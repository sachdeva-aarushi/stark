"""Comprehensive security, JWT authentication, and multi-tenant isolation test suite."""

from datetime import datetime, timedelta, timezone
import io
import uuid

import httpx
import jwt
import pytest
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from backend.app.core.config import get_settings
from backend.app.db.base import Base
from backend.app.db.models.document import Document
from backend.app.db.models.workflow_run import WorkflowRun
from backend.app.db.session import get_db
from backend.app.main import create_app
from backend.app.mcp.server import invoke_mcp_tool


TEST_JWT_SECRET = "test-super-secret-jwt-key-for-stark-hs256-32bytes"
TEST_ISSUER = "https://test-project.supabase.co/auth/v1"


def _make_token(
    user_id: uuid.UUID,
    email: str,
    expired: bool = False,
    issuer: str = TEST_ISSUER,
    secret: str = TEST_JWT_SECRET,
) -> str:
    now = datetime.now(timezone.utc)
    exp = now - timedelta(minutes=5) if expired else now + timedelta(minutes=30)
    payload = {
        "sub": str(user_id),
        "email": email,
        "role": "authenticated",
        "iss": issuer,
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
        "user_metadata": {"full_name": email.split("@")[0]},
    }
    return jwt.encode(payload, secret, algorithm="HS256")


@pytest.fixture
async def security_client(monkeypatch):
    """Provide an isolated FastAPI ASGI client backed by in-memory SQLite."""
    monkeypatch.setenv("APP_ENV", "test")
    monkeypatch.setenv("PUBLIC_URL", "https://test-project.supabase.co")
    monkeypatch.setenv("SUPABASE_JWT_SECRET", TEST_JWT_SECRET)
    get_settings.cache_clear()

    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def override_get_db():
        async with session_factory() as session:
            yield session

    app = create_app()
    app.dependency_overrides[get_db] = override_get_db

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client, session_factory

    await engine.dispose()
    get_settings.cache_clear()


@pytest.mark.asyncio
async def test_protected_endpoints_reject_missing_tokens(security_client):
    client, _ = security_client
    protected_gets = [
        "/api/v1/auth/me",
        "/api/v1/workspaces",
        "/api/v1/workspaces/current",
        "/api/v1/workflows",
        "/api/v1/workflows/stats",
        "/api/v1/documents",
        "/api/v1/approvals/pending",
        "/api/v1/analytics/datasets",
        "/api/v1/evaluations",
    ]
    for path in protected_gets:
        res = await client.get(path)
        assert res.status_code == 401, f"Expected 401 for GET {path}, got {res.status_code}"

    res_post = await client.post("/api/v1/workflows", json={"query": "test workflow"})
    assert res_post.status_code == 401


@pytest.mark.asyncio
async def test_invalid_expired_and_wrong_issuer_jwts_rejected(security_client):
    client, _ = security_client
    uid = uuid.uuid4()

    expired_token = _make_token(uid, "expired@stark.ai", expired=True)
    wrong_iss_token = _make_token(uid, "badiss@stark.ai", issuer="https://evil.example.com/auth/v1")
    wrong_sig_token = _make_token(uid, "badsig@stark.ai", secret="wrong-secret-key")

    for tok in (expired_token, wrong_iss_token, wrong_sig_token, "not.a.jwt"):
        res = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {tok}"})
        assert res.status_code == 401


@pytest.mark.asyncio
async def test_public_endpoints_and_security_headers(security_client):
    client, _ = security_client
    res_live = await client.get("/api/v1/health/live")
    assert res_live.status_code == 200
    assert res_live.headers.get("X-Content-Type-Options") == "nosniff"
    assert res_live.headers.get("X-Frame-Options") == "DENY"

    res_providers = await client.get("/api/v1/auth/providers")
    assert res_providers.status_code == 200
    assert res_providers.json() == {"google": False, "github": False}


@pytest.mark.asyncio
async def test_cross_user_workspace_and_resource_isolation(security_client):
    client, session_factory = security_client
    user_a = uuid.uuid4()
    user_b = uuid.uuid4()
    tok_a = _make_token(user_a, "alice@stark.ai")
    tok_b = _make_token(user_b, "bob@stark.ai")

    # Alice authenticates and gets her provisioned workspace
    me_a = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {tok_a}"})
    assert me_a.status_code == 200
    ws_a_id = me_a.json()["active_workspace"]["id"]

    # Bob authenticates and gets his own isolated workspace
    me_b = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {tok_b}"})
    assert me_b.status_code == 200
    ws_b_id = me_b.json()["active_workspace"]["id"]
    assert ws_a_id != ws_b_id

    # Alice creates an agent in her workspace
    agent_res = await client.post(
        f"/api/v1/workspaces/{ws_a_id}/agents",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={"name": "Alice Private Agent", "agent_type": "planner"},
    )
    assert agent_res.status_code == 201
    agent_a_id = agent_res.json()["id"]

    # Bob cannot read Alice's workspace or agents (403 Forbidden)
    assert (
        await client.get(f"/api/v1/workspaces/{ws_a_id}", headers={"Authorization": f"Bearer {tok_b}"})
    ).status_code == 403
    assert (
        await client.get(f"/api/v1/workspaces/{ws_a_id}/agents", headers={"Authorization": f"Bearer {tok_b}"})
    ).status_code == 403

    # Manipulated resource ID: Bob tries to fetch Alice's agent under Bob's workspace ID
    assert (
        await client.get(
            f"/api/v1/workspaces/{ws_b_id}/agents/{agent_a_id}",
            headers={"Authorization": f"Bearer {tok_b}"},
        )
    ).status_code == 404

    # Cross-workspace document isolation
    async with session_factory() as db:
        doc_a = Document(
            id=uuid.uuid4(),
            filename="secret.txt",
            original_filename="secret.txt",
            content_type="text/plain",
            file_size=128,
            checksum="abc123",
            status="COMPLETED",
            workspace_id=uuid.UUID(ws_a_id),
        )
        run_a = WorkflowRun(
            id=uuid.uuid4(),
            request_id=uuid.uuid4(),
            workspace_id=uuid.UUID(ws_a_id),
            user_id=user_a,
            user_query="Confidential Alice Query",
            status="WAITING_FOR_APPROVAL",
            approval_status="PENDING",
        )
        db.add_all([doc_a, run_a])
        await db.commit()
        doc_a_id = str(doc_a.id)
        run_a_id = str(run_a.id)

    # Bob cannot access or delete Alice's document
    assert (
        await client.get(f"/api/v1/documents/{doc_a_id}", headers={"Authorization": f"Bearer {tok_b}"})
    ).status_code == 403
    assert (
        await client.delete(f"/api/v1/documents/{doc_a_id}", headers={"Authorization": f"Bearer {tok_b}"})
    ).status_code == 403

    # Bob cannot view or approve Alice's workflow run
    assert (
        await client.get(f"/api/v1/workflows/{run_a_id}", headers={"Authorization": f"Bearer {tok_b}"})
    ).status_code == 403
    assert (
        await client.post(
            f"/api/v1/workflows/{run_a_id}/approval",
            headers={"Authorization": f"Bearer {tok_b}"},
            json={"decision": "APPROVE"},
        )
    ).status_code == 403


@pytest.mark.asyncio
async def test_upload_signature_validation_and_mcp_allowlist(security_client):
    client, _ = security_client
    uid = uuid.uuid4()
    tok = _make_token(uid, "upload@stark.ai")

    # Fake PDF without %PDF- signature must be rejected
    fake_pdf = io.BytesIO(b"not-actually-a-pdf-payload")
    res = await client.post(
        "/api/v1/documents",
        headers={"Authorization": f"Bearer {tok}"},
        files={"file": ("malicious.pdf", fake_pdf, "application/pdf")},
    )
    assert res.status_code == 400
    assert "PDF" in res.json()["detail"]

    # Unauthorized MCP tool invocation must be blocked
    mcp_res = await invoke_mcp_tool(
        "query_postgres",
        {"table": "analytics_orders"},
        allowed_tools=["get_dataset_schema"],
    )
    assert mcp_res.success is False
    assert "not permitted" in (mcp_res.error or "")
