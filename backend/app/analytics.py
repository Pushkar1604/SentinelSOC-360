from datetime import datetime, timedelta, timezone

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models import SecurityEvent


def get_security_analytics(db: Session):

    now = datetime.now(timezone.utc)

    current_hour = now.replace(
        minute=0,
        second=0,
        microsecond=0
    )

    start = current_hour - timedelta(hours=23)

    hour_bucket = func.date_trunc(
        "hour",
        func.timezone(
            "UTC",
            SecurityEvent.timestamp
        )
    )

    hourly_rows = db.execute(
        select(
            hour_bucket.label("hour"),
            func.count(SecurityEvent.id)
        )
        .where(
            SecurityEvent.timestamp >= start,
            SecurityEvent.timestamp <= now
        )
        .group_by(hour_bucket)
        .order_by(hour_bucket)
    ).all()

    hourly_counts = {
        hour.replace(
            tzinfo=timezone.utc
        ): count
        for hour, count in hourly_rows
    }

    timeline = []

    for index in range(24):

        hour = start + timedelta(hours=index)

        timeline.append({
            "hour": hour.strftime("%H:%M"),
            "timestamp": hour.isoformat(),
            "events": hourly_counts.get(hour, 0)
        })

    severity_rows = db.execute(
        select(
            SecurityEvent.severity,
            func.count(SecurityEvent.id)
        )
        .group_by(SecurityEvent.severity)
    ).all()

    event_type_rows = db.execute(
        select(
            SecurityEvent.event_type,
            func.count(SecurityEvent.id)
            .label("count")
        )
        .group_by(SecurityEvent.event_type)
        .order_by(
            func.count(SecurityEvent.id).desc()
        )
        .limit(10)
    ).all()

    source_rows = db.execute(
        select(
            SecurityEvent.source_ip,
            func.count(SecurityEvent.id)
            .label("count")
        )
        .where(
            SecurityEvent.severity.in_(
                ["CRITICAL", "HIGH"]
            )
        )
        .group_by(SecurityEvent.source_ip)
        .order_by(
            func.count(SecurityEvent.id).desc()
        )
        .limit(10)
    ).all()

    return {
        "timeline": timeline,

        "severity_distribution": [
            {
                "name": severity,
                "value": count
            }
            for severity, count in severity_rows
        ],

        "event_types": [
            {
                "name": event_type,
                "value": count
            }
            for event_type, count in event_type_rows
        ],

        "top_sources": [
            {
                "ip": ip,
                "count": count
            }
            for ip, count in source_rows
        ]
    }