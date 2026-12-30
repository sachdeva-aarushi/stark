"""Central security module: Supabase JWT verification, RBAC, workspace isolation, and rate limiting."""

from collections import defaultdict, deque
from dataclasses import dataclass
from functools import lru_cache
import time
from typing import Any, Deque, Dict, List, Optional, Sequence
import uuid

import jwt
from jwt import PyJWKClient, InvalidTokenError
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.config import get_settings
from backend.app.core.logging import get_logger
from backend.app.db.models.profile import Profile
from backend.app.db.models.workspace import Workspace
from backend.app.db.models.workspace_membership import WorkspaceMembership
from backend.app.db.session import get_db

logger = get_logger(__name__)

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedUser:
    """Verified user identity extracted from a validated Supabase JWT."""

    id: uuid.UUID
    email: Optional[str]
    role: str
    full_name: Optional[str]
    raw_claims: Dict[str, Any]


@lru_cache(maxsize=4)
def _get_jwk_client(jwks_url: str) -> PyJWKClient:
    """Cached PyJWKClient for verifying asymmetric Supabase JWTs (ES256/RS256)."""
    return PyJWKClient(jwks_url, cache_keys=True, lifespan=3600)


def _resolve_expected_issuer() -> Optional[str]:
    settings = get_settings()
    if not settings.PUBLIC_URL:
        return None
    return f"{settings.PUBLIC_URL.rstrip('/')}/auth/v1"


def _resolve_jwks_url() -> Optional[str]:
    settings = get_settings()
    if settings.SUPABASE_JWKS_URL:
        return settings.SUPABASE_JWKS_URL
    if settings.PUBLIC_URL:
        return f"{settings.PUBLIC_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
    return None


def verify_supabase_jwt(token: str) -> AuthenticatedUser:
    """Verify a Supabase JWT signature, expiration, and issuer.

    Supports both asymmetric JWKS (ES256/RS256) and symmetric HS256 (SUPABASE_JWT_SECRET).
    """
    settings = get_settings()
    if not token or not token.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = token.strip()
    expected_issuer = _resolve_expected_issuer()
    decode_options = {
        "verify_signature": True,
        "verify_exp": True,
        "verify_iat": True,
        "verify_aud": False,
        "require": ["exp", "sub"],
    }

    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg", "HS256")
    except InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Malformed authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    claims: Optional[Dict[str, Any]] = None

    try:
        if alg in ("ES256", "RS256"):
            jwks_url = _resolve_jwks_url()
            if not jwks_url:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authentication JWKS endpoint is not configured.",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            jwk_client = _get_jwk_client(jwks_url)
            signing_key = jwk_client.get_signing_key_from_jwt(token)
            claims = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                issuer=expected_issuer,
                options=decode_options,
            )
        elif alg == "HS256":
            if not settings.SUPABASE_JWT_SECRET:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="JWT secret verification is not configured.",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            claims = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                issuer=expected_issuer,
                options=decode_options,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Unsupported token algorithm '{alg}'.",
                headers={"WWW-Authenticate": "Bearer"},
            )
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token has expired.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except jwt.InvalidIssuerError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token issuer.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning(f"JWT verification failed: {exc}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    sub = claims.get("sub")
    try:
        user_uuid = uuid.UUID(str(sub))
    except (ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token subject is not a valid user UUID.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    user_meta = claims.get("user_metadata") or {}
    full_name = user_meta.get("full_name") or user_meta.get("name")
    role = claims.get("role") or "authenticated"

    return AuthenticatedUser(
        id=user_uuid,
        email=claims.get("email"),
        role=str(role),
        full_name=full_name,
        raw_claims=claims,
    )


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> AuthenticatedUser:
    """FastAPI dependency that enforces a valid Supabase Bearer JWT."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return verify_supabase_jwt(credentials.credentials)


async def ensure_user_profile_and_workspace(
    session: AsyncSession,
    user: AuthenticatedUser,
) -> Workspace:
    """Ensure the authenticated user has a Profile and at least one Workspace."""
    prof_res = await session.execute(select(Profile).where(Profile.id == user.id))
    profile = prof_res.scalar_one_or_none()
    if not profile:
        profile = Profile(
            id=user.id,
            email=user.email or f"{user.id}@users.stark.local",
            full_name=user.full_name,
        )
        session.add(profile)
        await session.flush()

    mem_res = await session.execute(
        select(Workspace)
        .join(WorkspaceMembership, WorkspaceMembership.workspace_id == Workspace.id)
        .where(WorkspaceMembership.user_id == user.id)
        .order_by(Workspace.created_at.asc())
        .limit(1)
    )
    workspace = mem_res.scalar_one_or_none()
    if workspace:
        return workspace

    # Check if user owns a workspace without a membership row
    own_res = await session.execute(
        select(Workspace)
        .where(Workspace.owner_id == user.id)
        .order_by(Workspace.created_at.asc())
        .limit(1)
    )
    workspace = own_res.scalar_one_or_none()
    if not workspace:
        display = user.full_name or (user.email.split("@")[0] if user.email else "Operator")
        slug = f"ws-{user.id.hex[:12]}"
        workspace = Workspace(
            id=uuid.uuid4(),
            name=f"{display}'s Workspace",
            slug=slug,
            description="Personal STARK orchestration workspace.",
            owner_id=user.id,
        )
        session.add(workspace)
        await session.flush()

    membership = WorkspaceMembership(
        id=uuid.uuid4(),
        workspace_id=workspace.id,
        user_id=user.id,
        role="owner",
    )
    session.add(membership)
    await session.commit()
    await session.refresh(workspace)
    return workspace


async def get_user_workspace_ids(
    session: AsyncSession,
    user: AuthenticatedUser,
) -> List[uuid.UUID]:
    """Return all workspace UUIDs the authenticated user is authorised to access."""
    stmt = (
        select(Workspace.id)
        .outerjoin(WorkspaceMembership, WorkspaceMembership.workspace_id == Workspace.id)
        .where(
            or_(
                WorkspaceMembership.user_id == user.id,
                Workspace.owner_id == user.id,
            )
        )
        .distinct()
    )
    res = await session.execute(stmt)
    return list(res.scalars().all())


async def resolve_workspace_for_user(
    session: AsyncSession,
    workspace_identifier: str,
    user: AuthenticatedUser,
    allowed_roles: Optional[Sequence[str]] = None,
) -> Workspace:
    """Resolve a workspace by UUID or slug and enforce user membership (403 otherwise)."""
    try:
        ws_uuid = uuid.UUID(workspace_identifier)
        stmt = select(Workspace).where(Workspace.id == ws_uuid)
    except ValueError:
        stmt = select(Workspace).where(Workspace.slug == workspace_identifier)

    res = await session.execute(stmt)
    workspace = res.scalar_one_or_none()
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace '{workspace_identifier}' not found.",
        )

    mem_res = await session.execute(
        select(WorkspaceMembership).where(
            WorkspaceMembership.workspace_id == workspace.id,
            WorkspaceMembership.user_id == user.id,
        )
    )
    membership = mem_res.scalar_one_or_none()

    is_owner = workspace.owner_id == user.id
    if not membership and not is_owner:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this workspace.",
        )

    if allowed_roles is not None and not is_owner:
        if not membership or membership.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient workspace permissions for this operation.",
            )

    return workspace


class SlidingWindowRateLimiter:
    """In-memory per-IP sliding-window rate limiter for API & brute-force protection."""

    def __init__(self) -> None:
        self._buckets: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int, window_seconds: int = 60) -> Optional[int]:
        """Return retry-after seconds if rate limit exceeded, else None."""
        now = time.monotonic()
        cutoff = now - window_seconds
        bucket = self._buckets[key]
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= limit:
            retry_after = max(1, int(window_seconds - (now - bucket[0])))
            return retry_after
        bucket.append(now)
        return None


rate_limiter = SlidingWindowRateLimiter()


def get_client_ip(request: Request) -> str:
    """Extract client IP safely respecting X-Forwarded-For."""
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"
