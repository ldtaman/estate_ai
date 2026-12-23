from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.security import hash_password
from app.models.user import User
from app.schemas.user import UserCreate


def list_all_users(db: Session) -> list[User]:
    """Return all users ordered by ID."""
    return list(db.scalars(select(User).order_by(User.id)).all())


def create_user_account(db: Session, payload: UserCreate) -> User:
    """Create a user with the requested role after checking email uniqueness."""
    existing = db.scalar(select(User).where(User.email == payload.email))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
