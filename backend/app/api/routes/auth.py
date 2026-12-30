"""Authentication & User Identity API routes."""

from typing import List, Optional
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.security import (
    AuthenticatedUser,
    ensure_user_profile_and_workspace,
    get_current_user,
    get_user_workspace_ids,
)
from backend.app.db.models.workspace import Workspace
from backend.app.db.session import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


class AuthWorkspaceSummary(BaseModel):
    id: str
    name: str
    slug: str


class AuthMeResponse(BaseModel):
    id: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    role: str
    active_workspace: AuthWorkspaceSummary
    workspaces: List[AuthWorkspaceSummary]


class AuthProvidersResponse(BaseModel):
    google: bool = False
    github: bool = False


@router.get(
    "/me",
    response_model=AuthMeResponse,
    status_code=status.HTTP_200_OK,
    summary="Get authenticated user profile and workspaces",
)
async def get_me_endpoint(
    current_user: AuthenticatedUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_db),
) -> AuthMeResponse:
    """Return the verified user identity and ensure default workspace provisioning."""
    primary_ws = await ensure_user_profile_and_workspace(session, current_user)
    ws_ids = await get_user_workspace_ids(session, current_user)

    res = await session.execute(
        select(Workspace).where(Workspace.id.in_(ws_ids)).order_by(Workspace.created_at.asc())
    )
    workspaces = list(res.scalars().all())

    return AuthMeResponse(
        id=str(current_user.id),
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        active_workspace=AuthWorkspaceSummary(
            id=str(primary_ws.id),
            name=primary_ws.name,
            slug=primary_ws.slug,
        ),
        workspaces=[
            AuthWorkspaceSummary(id=str(w.id), name=w.name, slug=w.slug)
            for w in workspaces
        ],
    )


@router.get(
    "/providers",
    response_model=AuthProvidersResponse,
    status_code=status.HTTP_200_OK,
    summary="Get configured OAuth providers",
)
async def get_auth_providers() -> AuthProvidersResponse:
    """Return which social OAuth providers are enabled in Supabase."""
    return AuthProvidersResponse(google=False, github=False)
