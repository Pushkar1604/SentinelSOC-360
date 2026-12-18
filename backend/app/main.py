import os

from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    Depends,
    Query,
    WebSocket,
    WebSocketDisconnect
)

from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import select, func, text
from sqlalchemy.orm import Session

from starlette.concurrency import run_in_threadpool

from app.database import Base, engine, get_db
from app.models import SecurityEvent

from app.schemas import (
    SecurityEventCreate,
    SecurityEventResponse,
    DashboardStats,
    Severity
)

from app.websocket_manager import manager


@asynccontextmanager
async def lifespan(app: FastAPI):

    await run_in_threadpool(
        Base.metadata.create_all,
        bind=engine
    )

    print("SentinelSOC 360 backend started")

    yield

    engine.dispose()


app = FastAPI(
    title="SentinelSOC 360 API",
    description="Real-time SOC platform",
    version="1.0.0",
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
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


@app.get("/")
def root():

    return {
        "application": "SentinelSOC 360",
        "version": "1.0.0",
        "status": "RUNNING"
    }


@app.get("/api/health")
def health_check(
    db: Session = Depends(get_db)
):

    db.execute(text("SELECT 1"))

    return {
        "backend": "ONLINE",
        "database": "CONNECTED"
    }


def save_event(event, db):

    new_event = SecurityEvent(
        event_type=event.event_type,
        source_ip=str(event.source_ip),
        destination_ip=str(event.destination_ip),
        severity=event.severity,
        source=event.source,
        message=event.message
    )

    try:
        db.add(new_event)
        db.commit()
        db.refresh(new_event)

        return SecurityEventResponse.model_validate(
            new_event
        )

    except Exception:
        db.rollback()
        raise


@app.post(
    "/api/events",
    response_model=SecurityEventResponse,
    status_code=201
)
async def create_event(
    event: SecurityEventCreate,
    db: Session = Depends(get_db)
):

    saved_event = await run_in_threadpool(
        save_event,
        event,
        db
    )

    await manager.broadcast({
        "type": "NEW_EVENT",
        "data": saved_event.model_dump(mode="json")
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
    severity: Severity | None = None,
    db: Session = Depends(get_db)
):

    statement = select(SecurityEvent)

    if severity:
        statement = statement.where(
            SecurityEvent.severity == severity
        )

    statement = statement.order_by(
        SecurityEvent.id.desc()
    ).limit(limit)

    return db.scalars(statement).all()


@app.get(
    "/api/stats",
    response_model=DashboardStats
)
def get_stats(
    db: Session = Depends(get_db)
):

    rows = db.execute(
        select(
            SecurityEvent.severity,
            func.count(SecurityEvent.id)
        ).group_by(SecurityEvent.severity)
    ).all()

    counts = dict(rows)

    open_events = db.scalar(
        select(
            func.count(SecurityEvent.id)
        ).where(
            SecurityEvent.status == "OPEN"
        )
    )

    return {
        "total_events": sum(counts.values()),
        "critical": counts.get("CRITICAL", 0),
        "high": counts.get("HIGH", 0),
        "medium": counts.get("MEDIUM", 0),
        "low": counts.get("LOW", 0),
        "info": counts.get("INFO", 0),
        "open_events": open_events or 0
    }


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