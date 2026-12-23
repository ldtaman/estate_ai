from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_owner_scope
from app.database.sessions import get_db
from app.models.campaign import Campaign
from app.models.user import User
from app.schemas.campaign import CampaignCreate, CampaignResponse, CampaignUpdate
from app.services import campaign_service

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


@router.get("", response_model=list[CampaignResponse])
def list_campaigns(
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    owner_scope: int | None = Depends(get_owner_scope),
) -> list[Campaign]:
    """List campaigns owned by the caller (or all campaigns for admins)."""
    return campaign_service.list_campaigns(db, owner_scope, status_filter=status_filter)


@router.post("", response_model=CampaignResponse, status_code=status.HTTP_201_CREATED)
def create_campaign(
    payload: CampaignCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Campaign:
    """Create a new campaign."""
    return campaign_service.create_campaign(db, payload, current_user)


@router.get("/{campaign_id}", response_model=CampaignResponse)
def get_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Campaign:
    """Get a single campaign by ID."""
    return campaign_service.get_campaign_by_id(db, campaign_id, current_user)


@router.put("/{campaign_id}", response_model=CampaignResponse)
def update_campaign(
    campaign_id: int,
    payload: CampaignUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Campaign:
    """Update an existing campaign."""
    return campaign_service.update_campaign(db, campaign_id, payload, current_user)


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    """Delete a campaign and its contact list."""
    campaign_service.delete_campaign(db, campaign_id, current_user)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
