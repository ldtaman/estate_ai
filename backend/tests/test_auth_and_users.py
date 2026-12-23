import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth.security import hash_password
from app.database.base import Base
from app.database.sessions import get_db
from app.models.user import User
from main import app

SQLALCHEMY_TEST_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_TEST_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


@pytest.fixture()
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health_check(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_register_login_and_me(client: TestClient):
    reg = client.post(
        "/api/auth/register",
        json={"name": "Rahul Owner", "email": "rahul@example.com", "password": "password123"},
    )
    assert reg.status_code == 201
    data = reg.json()
    assert data["email"] == "rahul@example.com"
    assert data["role"] == "owner"
    assert "password_hash" not in data

    dup = client.post(
        "/api/auth/register",
        json={"name": "Rahul Owner", "email": "rahul@example.com", "password": "password123"},
    )
    assert dup.status_code == 409

    login = client.post(
        "/api/auth/login",
        json={"email": "rahul@example.com", "password": "password123"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "rahul@example.com"


def test_login_invalid_credentials(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"email": "missing@example.com", "password": "wrongpassword"},
    )
    assert res.status_code == 401


def test_users_rbac_owner_forbidden_admin_allowed(client: TestClient, db_session):
    owner = User(
        name="Owner User",
        email="owner@example.com",
        password_hash=hash_password("password123"),
        role="owner",
    )
    admin = User(
        name="Admin User",
        email="admin@example.com",
        password_hash=hash_password("password123"),
        role="admin",
    )
    db_session.add_all([owner, admin])
    db_session.commit()

    owner_token = client.post(
        "/api/auth/login",
        json={"email": "owner@example.com", "password": "password123"},
    ).json()["access_token"]

    forbidden = client.get("/api/users", headers={"Authorization": f"Bearer {owner_token}"})
    assert forbidden.status_code == 403

    admin_token = client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "password123"},
    ).json()["access_token"]

    listed = client.get("/api/users", headers={"Authorization": f"Bearer {admin_token}"})
    assert listed.status_code == 200
    assert len(listed.json()) == 2

    created = client.post(
        "/api/users",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "name": "Second Owner",
            "email": "owner2@example.com",
            "password": "password123",
            "role": "owner",
        },
    )
    assert created.status_code == 201
    assert created.json()["role"] == "owner"
