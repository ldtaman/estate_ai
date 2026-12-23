from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

CampaignStatus = Literal["draft", "active", "paused", "completed"]
AgentDirection = Literal["outbound", "inbound"]


class CampaignCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    agent_type: AgentDirection = "outbound"
    voicequik_agent_id: str | None = Field(default=None, max_length=100)
    startup_message: str | None = None
    configuration: dict[str, Any] | None = None


class CampaignUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    status: CampaignStatus | None = None
    agent_type: AgentDirection | None = None
    voicequik_agent_id: str | None = Field(default=None, max_length=100)
    startup_message: str | None = None
    configuration: dict[str, Any] | None = None


class CampaignResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    name: str
    status: CampaignStatus
    agent_type: AgentDirection
    voicequik_campaign_id: str | None
    voicequik_agent_id: str | None
    startup_message: str | None
    configuration: dict[str, Any] | None
    created_at: datetime
    updated_at: datetime
