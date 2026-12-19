from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    IPvAnyAddress
)


Severity = Literal[
    "CRITICAL",
    "HIGH",
    "MEDIUM",
    "LOW",
    "INFO"
]


EventStatus = Literal[
    "OPEN",
    "INVESTIGATING",
    "RESOLVED",
    "FALSE_POSITIVE"
]


class SecurityEventCreate(BaseModel):

    event_type: str = Field(
        min_length=1,
        max_length=100
    )

    source_ip: IPvAnyAddress

    destination_ip: IPvAnyAddress

    severity: Severity

    source: str = Field(
        min_length=1,
        max_length=100
    )

    message: str = Field(
        min_length=1,
        max_length=5000
    )


class SecurityEventResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: int
    event_type: str
    source_ip: str
    destination_ip: str
    severity: Severity
    source: str
    message: str
    status: EventStatus
    timestamp: datetime

    analyst_notes: str | None = None
    updated_at: datetime | None = None


class SecurityEventUpdate(BaseModel):

    status: EventStatus

    analyst_notes: str | None = Field(
        default=None,
        max_length=10000
    )


class DashboardStats(BaseModel):

    total_events: int
    critical: int
    high: int
    medium: int
    low: int
    info: int
    open_events: int
    investigating: int
    resolved: int
    false_positive: int