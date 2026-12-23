from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

CallStatus = Literal[
    "pending",
    "queued",
    "calling",
    "completed",
    "no_answer",
    "failed",
    "cancelled",
]


class CampaignListCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    phone: str = Field(..., min_length=7, max_length=20)
    email: EmailStr | None = None
    extra_data: dict[str, Any] | None = None


class CampaignListUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    phone: str | None = Field(default=None, min_length=7, max_length=20)
    email: EmailStr | None = None
    extra_data: dict[str, Any] | None = None
    call_status: CallStatus | None = None
    recording_url: str | None = None
    analysis: dict[str, Any] | None = None


class CampaignListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    campaign_id: int
    owner_id: int
    name: str
    phone: str
    email: EmailStr | None
    extra_data: dict[str, Any] | None
    call_status: CallStatus
    voicequik_contact_id: str | None
    recording_url: str | None
    analysis: dict[str, Any] | None
    created_at: datetime
    updated_at: datetime


class CampaignListImportError(BaseModel):
    row: int
    phone: str | None = None
    reason: str


class CampaignListImportResponse(BaseModel):
    total_rows: int
    added_rows: int
    duplicate_rows: int
    invalid_rows: int
    errors: list[CampaignListImportError] = Field(default_factory=list)
