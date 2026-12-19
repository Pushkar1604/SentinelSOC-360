import os
import time

from datetime import datetime, timezone
from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    Depends,
    Query,
    HTTPException,
    WebSocket,
    WebSocketDisconnect
)

from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import select, func, text, or_
from sqlalchemy.orm import Session

from starlette.concurrency import run_in_threadpool

from app.database import (
    Base,
    engine,
    get_db,
    SessionLocal
)

from app.models import SecurityEvent

from app.schemas import (
    SecurityEventCreate,
    SecurityEventResponse,
    SecurityEventUpdate,
    DashboardStats,
    Severity,
    EventStatus
)

from app.analytics import get_security_analytics
from app.websocket_manager import manager


START_TIME = time.monotonic()


@asynccontextmanager
async def lifespan(app: FastAPI):

    await run_in_threadpool(
        Base.metadata.create_all,
        bind=engine
    )

    print("SentinelSOC 360 v2 backend started")

    yield

    engine.dispose()


app = FastAPI(
    title="SentinelSOC 360 API",
    description="Enterprise SOC Platform",
    version="2.0.0",
    lifespan=lifespan
)


FRONTEND_ORIGIN = os.getenv(
    "FRONTEND_ORIGIN",
    "http://localhost:3000"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"]
)


@app.get("/")
def root():

    return {
        "application": "SentinelSOC 360",
        "version": "2.0.0",
        "status": "RUNNING"
    }


@app.get("/api/health")
def health_check():

    started = time.perf_counter()

    database_status = "CONNECTED"
    total_events = None

    try:

        with SessionLocal() as db:

            db.execute(text("SELECT 1"))

            total_events = db.scalar(
                select(
                    func.count(SecurityEvent.id)
                )
            )

    except Exception:

        database_status = "DISCONNECTED"

    latency = round(
        (time.perf_counter() - started) * 1000,
        2
    )

    return {
        "backend": "ONLINE",
        "database": database_status,
        "status": (
            "HEALTHY"
            if database_status == "CONNECTED"
            else "DEGRADED"
        ),
        "database_latency_ms": latency,
        "uptime_seconds": int(
            time.monotonic() - START_TIME
        ),
        "websocket_clients": len(
            manager.active_connections
        ),
        "total_events": total_events,
        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    }


def save_event(event):

    with SessionLocal() as db:

        new_event = SecurityEvent(
            event_type=event.event_type,
            source_ip=str(event.source_ip),
            destination_ip=str(
                event.destination_ip
            ),
            severity=event.severity,
            source=event.source,
            message=event.message
        )

        db.add(new_event)

        db.commit()

        db.refresh(new_event)

        return SecurityEventResponse.model_validate(
            new_event
        )


@app.post(
    "/api/events",
    response_model=SecurityEventResponse,
    status_code=201
)
async def create_event(
    event: SecurityEventCreate
):

    saved_event = await run_in_threadpool(
        save_event,
        event
    )

    await manager.broadcast({
        "type": "NEW_EVENT",
        "data": saved_event.model_dump(
            mode="json"
        )
    })

    return saved_event


@app.get(
    "/api/events",
    response_model=list[SecurityEventResponse]
)
def get_events(

    limit: int = Query(
        default=100,
        ge=1,
        le=500
    ),

    offset: int = Query(
        default=0,
        ge=0
    ),

    severity: Severity | None = None,

    status: EventStatus | None = None,

    search: str | None = Query(
        default=None,
        max_length=200
    ),

    db: Session = Depends(get_db)
):

    statement = select(SecurityEvent)

    if severity:

        statement = statement.where(
            SecurityEvent.severity == severity
        )

    if status:

        statement = statement.where(
            SecurityEvent.status == status
        )

    if search:

        pattern = f"%{search}%"

        statement = statement.where(
            or_(
                SecurityEvent.event_type.ilike(
                    pattern
                ),
                SecurityEvent.source_ip.ilike(
                    pattern
                ),
                SecurityEvent.destination_ip.ilike(
                    pattern
                ),
                SecurityEvent.message.ilike(
                    pattern
                ),
                SecurityEvent.source.ilike(
                    pattern
                )
            )
        )

    statement = (
        statement
        .order_by(SecurityEvent.id.desc())
        .offset(offset)
        .limit(limit)
    )

    return db.scalars(statement).all()


@app.get(
    "/api/events/{event_id}",
    response_model=SecurityEventResponse
)
def get_event(

    event_id: int,

    db: Session = Depends(get_db)
):

    event = db.get(
        SecurityEvent,
        event_id
    )

    if event is None:

        raise HTTPException(
            status_code=404,
            detail="Security event not found"
        )

    return event


def update_event_record(
    event_id,
    payload
):

    with SessionLocal() as db:

        event = db.get(
            SecurityEvent,
            event_id
        )

        if event is None:

            raise HTTPException(
                status_code=404,
                detail="Security event not found"
            )

        event.status = payload.status

        if "analyst_notes" in payload.model_fields_set:

            event.analyst_notes = (
                payload.analyst_notes
            )

        event.updated_at = datetime.now(
            timezone.utc
        )

        db.commit()

        db.refresh(event)

        return SecurityEventResponse.model_validate(
            event
        )


@app.patch(
    "/api/events/{event_id}",
    response_model=SecurityEventResponse
)
async def update_event(

    event_id: int,

    payload: SecurityEventUpdate
):

    event = await run_in_threadpool(
        update_event_record,
        event_id,
        payload
    )

    await manager.broadcast({
        "type": "EVENT_UPDATED",
        "data": event.model_dump(mode="json")
    })

    return event


@app.get(
    "/api/stats",
    response_model=DashboardStats
)
def get_stats(
    db: Session = Depends(get_db)
):

    severity_rows = db.execute(
        select(
            SecurityEvent.severity,
            func.count(SecurityEvent.id)
        )
        .group_by(SecurityEvent.severity)
    ).all()

    status_rows = db.execute(
        select(
            SecurityEvent.status,
            func.count(SecurityEvent.id)
        )
        .group_by(SecurityEvent.status)
    ).all()

    severity = dict(severity_rows)

    statuses = dict(status_rows)

    return {
        "total_events": sum(
            severity.values()
        ),
        "critical": severity.get(
            "CRITICAL", 0
        ),
        "high": severity.get(
            "HIGH", 0
        ),
        "medium": severity.get(
            "MEDIUM", 0
        ),
        "low": severity.get(
            "LOW", 0
        ),
        "info": severity.get(
            "INFO", 0
        ),
        "open_events": statuses.get(
            "OPEN", 0
        ),
        "investigating": statuses.get(
            "INVESTIGATING", 0
        ),
        "resolved": statuses.get(
            "RESOLVED", 0
        ),
        "false_positive": statuses.get(
            "FALSE_POSITIVE", 0
        )
    }


@app.get("/api/analytics")
def analytics(
    db: Session = Depends(get_db)
):

    return get_security_analytics(db)


@app.get(
    "/api/threats",
    response_model=list[SecurityEventResponse]
)
def get_threats(

    limit: int = Query(
        default=100,
        ge=1,
        le=500
    ),

    db: Session = Depends(get_db)
):

    statement = (
        select(SecurityEvent)
        .where(
            SecurityEvent.severity.in_(
                ["CRITICAL", "HIGH"]
            ),
            SecurityEvent.status.in_(
                ["OPEN", "INVESTIGATING"]
            )
        )
        .order_by(
            SecurityEvent.id.desc()
        )
        .limit(limit)
    )

    return db.scalars(statement).all()


@app.websocket("/ws/events")
async def websocket_endpoint(
    websocket: WebSocket
):

    origin = websocket.headers.get("origin")

    if origin != FRONTEND_ORIGIN:

        await websocket.close(code=1008)

        return

    await manager.connect(websocket)

    try:

        while True:

            await websocket.receive_text()

    except WebSocketDisconnect:

        pass

    finally:

        manager.disconnect(websocket)