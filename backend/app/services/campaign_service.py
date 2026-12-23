from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import ensure_owner_access
from app.models.campaign import Campaign
from app.models.user import User
from app.schemas.campaign import CampaignCreate, CampaignUpdate


def list_campaigns(
    db: Session,
    owner_scope: int | None,
    status_filter: str | None = None,
) -> list[Campaign]:
    """List campaigns visible to the caller (scoped by owner_id for owners)."""
    stmt = select(Campaign).order_by(Campaign.created_at.desc())
    if owner_scope is not None:
        stmt = stmt.where(Campaign.owner_id == owner_scope)
    if status_filter:
        stmt = stmt.where(Campaign.status == status_filter)
    return list(db.scalars(stmt).all())


def get_campaign_by_id(
    db: Session,
    campaign_id: int,
    current_user: User,
) -> Campaign:
    """Fetch a single campaign and verify ownership."""
    campaign = db.get(Campaign, campaign_id)
    if campaign is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )
    ensure_owner_access(campaign.owner_id, current_user)
    return campaign


def create_campaign(
    db: Session,
    payload: CampaignCreate,
    current_user: User,
) -> Campaign:
    """Create a new campaign owned by the authenticated user."""
    campaign = Campaign(
        owner_id=current_user.id,
        name=payload.name.strip(),
        status="draft",
        agent_type=payload.agent_type,
        voicequik_agent_id=payload.voicequik_agent_id,
        startup_message=payload.startup_message,
        configuration=payload.configuration,
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


def update_campaign(
    db: Session,
    campaign_id: int,
    payload: CampaignUpdate,
    current_user: User,
) -> Campaign:
    """Update an existing campaign with strict owner authorization."""
    campaign = get_campaign_by_id(db, campaign_id, current_user)
    updates = payload.model_dump(exclude_unset=True)
    if "name" in updates and updates["name"] is not None:
        updates["name"] = updates["name"].strip()

    for field, value in updates.items():
        setattr(campaign, field, value)

    db.commit()
    db.refresh(campaign)
    return campaign


def delete_campaign(
    db: Session,
    campaign_id: int,
    current_user: User,
) -> None:
    """Delete a campaign owned by the caller (cascades to campaign_lists)."""
    campaign = get_campaign_by_id(db, campaign_id, current_user)
    db.delete(campaign)
    db.commit()
