from fastapi import APIRouter

from app.routes import auth, campaign_lists, campaigns, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(campaigns.router)
api_router.include_router(campaign_lists.router)
