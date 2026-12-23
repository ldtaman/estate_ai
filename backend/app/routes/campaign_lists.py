from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.sessions import get_db
from app.models.campaign_list import CampaignList
from app.models.user import User
from app.schemas.campaign_list import (
    CampaignListCreate,
    CampaignListImportResponse,
    CampaignListResponse,
    CampaignListUpdate,
)
from app.services import campaign_list_service

router = APIRouter(tags=["Campaign Lists"])


@router.get("/campaigns/{campaign_id}/list", response_model=list[CampaignListResponse])
def list_campaign_contacts(
    campaign_id: int,
    call_status: str | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CampaignList]:
    """List contacts in a campaign."""
    return campaign_list_service.list_campaign_contacts(
        db,
        campaign_id,
        current_user,
        call_status=call_status,
        search=search,
    )


@router.post(
    "/campaigns/{campaign_id}/list",
    response_model=CampaignListResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_contact(
    campaign_id: int,
    payload: CampaignListCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CampaignList:
    """Add a single contact to a campaign."""
    return campaign_list_service.add_contact(db, campaign_id, payload, current_user)


@router.post(
    "/campaigns/{campaign_id}/list/import",
    response_model=CampaignListImportResponse,
)
async def import_contacts_csv(
    campaign_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CampaignListImportResponse:
    """Bulk import contacts from a CSV file into a campaign."""
    filename = (file.filename or "").lower()
    if not filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV files are supported",
        )
    contents = await file.read()
    return campaign_list_service.import_contacts_csv(db, campaign_id, contents, current_user)


@router.get("/campaign-lists/{contact_id}", response_model=CampaignListResponse)
def get_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CampaignList:
    """Get a single campaign contact by ID."""
    return campaign_list_service.get_contact_by_id(db, contact_id, current_user)


@router.put("/campaign-lists/{contact_id}", response_model=CampaignListResponse)
def update_contact(
    contact_id: int,
    payload: CampaignListUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CampaignList:
    """Update a campaign contact."""
    return campaign_list_service.update_contact(db, contact_id, payload, current_user)


@router.delete("/campaign-lists/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    """Delete a campaign contact."""
    campaign_list_service.delete_contact(db, contact_id, current_user)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
