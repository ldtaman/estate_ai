import csv
import io
import re
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.auth.dependencies import ensure_owner_access
from app.models.campaign_list import CampaignList
from app.models.user import User
from app.schemas.campaign_list import (
    CampaignListCreate,
    CampaignListImportError,
    CampaignListImportResponse,
    CampaignListUpdate,
)
from app.services.campaign_service import get_campaign_by_id

E164_RE = re.compile(r"^\+[1-9]\d{6,14}$")


def normalize_phone(raw_phone: str) -> str:
    """Normalize a phone number to E.164 format (uses phonenumbers if installed)."""
    cleaned = raw_phone.strip()
    if not cleaned:
        raise ValueError("Phone number is required")

    try:
        import phonenumbers  # type: ignore[import-not-found]

        parsed = phonenumbers.parse(cleaned, "IN")
        if not phonenumbers.is_valid_number(parsed):
            raise ValueError("Invalid phone number")
        return phonenumbers.format_number(parsed, phonenumbers.PhoneNumberFormat.E164)
    except ImportError:
        compact = re.sub(r"[\s\-()]", "", cleaned)
        if not compact.startswith("+") and compact.isdigit() and len(compact) == 10:
            compact = f"+91{compact}"
        elif not compact.startswith("+") and compact.isdigit() and 11 <= len(compact) <= 15:
            compact = f"+{compact}"
        if not E164_RE.match(compact):
            raise ValueError("Phone number must be valid E.164 format (e.g. +919876543210)")
        return compact


def list_campaign_contacts(
    db: Session,
    campaign_id: int,
    current_user: User,
    call_status: str | None = None,
    search: str | None = None,
) -> list[CampaignList]:
    """List contacts in a campaign owned by the caller."""
    campaign = get_campaign_by_id(db, campaign_id, current_user)
    stmt = (
        select(CampaignList)
        .where(CampaignList.campaign_id == campaign.id)
        .order_by(CampaignList.created_at.desc())
    )
    if call_status:
        stmt = stmt.where(CampaignList.call_status == call_status)
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                CampaignList.name.ilike(pattern),
                CampaignList.phone.ilike(pattern),
            )
        )
    return list(db.scalars(stmt).all())


def get_contact_by_id(
    db: Session,
    contact_id: int,
    current_user: User,
) -> CampaignList:
    """Fetch a single campaign contact and verify ownership."""
    contact = db.get(CampaignList, contact_id)
    if contact is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact not found",
        )
    ensure_owner_access(contact.owner_id, current_user)
    return contact


def add_contact(
    db: Session,
    campaign_id: int,
    payload: CampaignListCreate,
    current_user: User,
) -> CampaignList:
    """Add a single contact to a campaign after E.164 normalization & dedupe."""
    campaign = get_campaign_by_id(db, campaign_id, current_user)
    try:
        phone = normalize_phone(payload.phone)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )

    existing = db.scalar(
        select(CampaignList).where(
            CampaignList.campaign_id == campaign.id,
            CampaignList.phone == phone,
        )
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Phone number already exists in this campaign",
        )

    contact = CampaignList(
        campaign_id=campaign.id,
        owner_id=campaign.owner_id,
        name=payload.name.strip(),
        phone=phone,
        email=str(payload.email).lower().strip() if payload.email else None,
        extra_data=payload.extra_data,
        call_status="pending",
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


def update_contact(
    db: Session,
    contact_id: int,
    payload: CampaignListUpdate,
    current_user: User,
) -> CampaignList:
    """Update a contact in a campaign with duplicate phone protection."""
    contact = get_contact_by_id(db, contact_id, current_user)
    updates = payload.model_dump(exclude_unset=True)

    if "name" in updates and updates["name"] is not None:
        updates["name"] = updates["name"].strip()

    if "email" in updates and updates["email"] is not None:
        updates["email"] = str(updates["email"]).lower().strip()

    if "phone" in updates and updates["phone"] is not None:
        try:
            normalized = normalize_phone(updates["phone"])
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(exc),
            )
        duplicate = db.scalar(
            select(CampaignList).where(
                CampaignList.campaign_id == contact.campaign_id,
                CampaignList.phone == normalized,
                CampaignList.id != contact.id,
            )
        )
        if duplicate is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Phone number already exists in this campaign",
            )
        updates["phone"] = normalized

    for field, value in updates.items():
        setattr(contact, field, value)

    db.commit()
    db.refresh(contact)
    return contact


def delete_contact(
    db: Session,
    contact_id: int,
    current_user: User,
) -> None:
    """Delete a contact owned by the caller."""
    contact = get_contact_by_id(db, contact_id, current_user)
    db.delete(contact)
    db.commit()


def import_contacts_csv(
    db: Session,
    campaign_id: int,
    csv_bytes: bytes,
    current_user: User,
) -> CampaignListImportResponse:
    """Bulk import contacts from a UTF-8 CSV with E.164 normalization and dedupe."""
    campaign = get_campaign_by_id(db, campaign_id, current_user)

    try:
        text = csv_bytes.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file must be UTF-8 encoded",
        )

    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file has no header row",
        )

    existing_phones = set(
        db.scalars(
            select(CampaignList.phone).where(CampaignList.campaign_id == campaign.id)
        ).all()
    )

    total_rows = 0
    added_rows = 0
    duplicate_rows = 0
    invalid_rows = 0
    errors: list[CampaignListImportError] = []
    to_insert: list[CampaignList] = []

    for row_index, raw_row in enumerate(reader, start=2):
        total_rows += 1
        row = {
            (k or "").strip().lower(): (v or "").strip()
            for k, v in raw_row.items()
        }

        name = row.get("name") or row.get("full_name") or ""
        raw_phone = row.get("phone") or row.get("phone_number") or row.get("number") or ""
        email = row.get("email") or None

        if not name:
            invalid_rows += 1
            errors.append(
                CampaignListImportError(row=row_index, phone=raw_phone or None, reason="Missing name")
            )
            continue

        try:
            phone = normalize_phone(raw_phone)
        except ValueError as exc:
            invalid_rows += 1
            errors.append(
                CampaignListImportError(row=row_index, phone=raw_phone or None, reason=str(exc))
            )
            continue

        if phone in existing_phones:
            duplicate_rows += 1
            continue

        existing_phones.add(phone)

        reserved = {"name", "full_name", "phone", "phone_number", "number", "email"}
        extra_data: dict[str, Any] = {
            k: v for k, v in row.items() if k not in reserved and v
        }

        to_insert.append(
            CampaignList(
                campaign_id=campaign.id,
                owner_id=campaign.owner_id,
                name=name,
                phone=phone,
                email=email.lower() if email else None,
                extra_data=extra_data or None,
                call_status="pending",
            )
        )
        added_rows += 1

    if to_insert:
        db.add_all(to_insert)
        db.commit()

    return CampaignListImportResponse(
        total_rows=total_rows,
        added_rows=added_rows,
        duplicate_rows=duplicate_rows,
        invalid_rows=invalid_rows,
        errors=errors,
    )
