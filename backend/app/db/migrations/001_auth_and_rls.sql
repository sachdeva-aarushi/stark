-- ==============================================================================
-- STARK Authentication, Multi-Tenant Workspace Isolation & Row Level Security
-- Target: Supabase PostgreSQL
-- ==============================================================================

-- 1. Profiles table linked to auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(320) NOT NULL UNIQUE,
    full_name VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Add ownership and tenant columns to existing tables
ALTER TABLE public.workspaces
    ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS ix_workspaces_owner_id ON public.workspaces(owner_id);

CREATE TABLE IF NOT EXISTS public.workspace_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(32) NOT NULL DEFAULT 'member',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_workspace_membership_ws_user UNIQUE (workspace_id, user_id)
);

CREATE INDEX IF NOT EXISTS ix_workspace_memberships_ws_id ON public.workspace_memberships(workspace_id);
CREATE INDEX IF NOT EXISTS ix_workspace_memberships_user_id ON public.workspace_memberships(user_id);

ALTER TABLE public.workflow_runs
    ADD COLUMN IF NOT EXISTS workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS ix_workflow_runs_workspace_id ON public.workflow_runs(workspace_id);
CREATE INDEX IF NOT EXISTS ix_workflow_runs_user_id ON public.workflow_runs(user_id);

ALTER TABLE public.evaluation_runs
    ADD COLUMN IF NOT EXISTS workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS ix_evaluation_runs_workspace_id ON public.evaluation_runs(workspace_id);
CREATE INDEX IF NOT EXISTS ix_evaluation_runs_user_id ON public.evaluation_runs(user_id);

-- 3. Auto-provision profile + default personal workspace on Supabase signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    new_ws_id UUID;
    display_name TEXT;
    ws_slug TEXT;
BEGIN
    display_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        split_part(NEW.email, '@', 1),
        'Operator'
    );

    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, display_name)
    ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
            updated_at = NOW();

    new_ws_id := gen_random_uuid();
    ws_slug := 'ws-' || replace(NEW.id::text, '-', '');

    INSERT INTO public.workspaces (id, name, slug, description, owner_id)
    VALUES (
        new_ws_id,
        display_name || '''s Workspace',
        ws_slug,
        'Personal STARK orchestration workspace.',
        NEW.id
    )
    ON CONFLICT (slug) DO NOTHING;

    INSERT INTO public.workspace_memberships (workspace_id, user_id, role)
    SELECT id, NEW.id, 'owner'
    FROM public.workspaces
    WHERE slug = ws_slug
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Security-definer helper to avoid RLS recursion on workspace_memberships
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_memberships wm
        WHERE wm.workspace_id = ws_id
          AND wm.user_id = auth.uid()
    )
    OR EXISTS (
        SELECT 1
        FROM public.workspaces w
        WHERE w.id = ws_id
          AND w.owner_id = auth.uid()
    );
$$;

-- 5. Enable Row Level Security (RLS) across all application tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;

-- 6. Policies: Profiles (users can only view/edit their own profile)
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT TO authenticated
    USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- 7. Policies: Workspaces
DROP POLICY IF EXISTS "workspaces_select_member" ON public.workspaces;
CREATE POLICY "workspaces_select_member" ON public.workspaces
    FOR SELECT TO authenticated
    USING (public.is_workspace_member(id));

DROP POLICY IF EXISTS "workspaces_insert_owner" ON public.workspaces;
CREATE POLICY "workspaces_insert_owner" ON public.workspaces
    FOR INSERT TO authenticated
    WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "workspaces_update_owner" ON public.workspaces;
CREATE POLICY "workspaces_update_owner" ON public.workspaces
    FOR UPDATE TO authenticated
    USING (owner_id = auth.uid())
    WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "workspaces_delete_owner" ON public.workspaces;
CREATE POLICY "workspaces_delete_owner" ON public.workspaces
    FOR DELETE TO authenticated
    USING (owner_id = auth.uid());

-- 8. Policies: Workspace Memberships
DROP POLICY IF EXISTS "memberships_select_member" ON public.workspace_memberships;
CREATE POLICY "memberships_select_member" ON public.workspace_memberships
    FOR SELECT TO authenticated
    USING (user_id = auth.uid() OR public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "memberships_manage_owner" ON public.workspace_memberships;
CREATE POLICY "memberships_manage_owner" ON public.workspace_memberships
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.workspaces w
            WHERE w.id = workspace_id AND w.owner_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.workspaces w
            WHERE w.id = workspace_id AND w.owner_id = auth.uid()
        )
    );

-- 9. Policies: Agent Definitions
DROP POLICY IF EXISTS "agents_workspace_isolation" ON public.agent_definitions;
CREATE POLICY "agents_workspace_isolation" ON public.agent_definitions
    FOR ALL TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- 10. Policies: Workflow Definitions
DROP POLICY IF EXISTS "workflow_defs_workspace_isolation" ON public.workflow_definitions;
CREATE POLICY "workflow_defs_workspace_isolation" ON public.workflow_definitions
    FOR ALL TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

-- 11. Policies: Workflow Runs
DROP POLICY IF EXISTS "workflow_runs_workspace_isolation" ON public.workflow_runs;
CREATE POLICY "workflow_runs_workspace_isolation" ON public.workflow_runs
    FOR ALL TO authenticated
    USING (
        (workspace_id IS NOT NULL AND public.is_workspace_member(workspace_id))
        OR (workspace_id IS NULL AND user_id = auth.uid())
    )
    WITH CHECK (
        (workspace_id IS NOT NULL AND public.is_workspace_member(workspace_id))
        OR (workspace_id IS NULL AND user_id = auth.uid())
    );

-- 12. Policies: Workflow Steps (execution events)
DROP POLICY IF EXISTS "workflow_steps_workspace_isolation" ON public.workflow_steps;
CREATE POLICY "workflow_steps_workspace_isolation" ON public.workflow_steps
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.workflow_runs r
            WHERE r.id = workflow_run_id
              AND (
                  (r.workspace_id IS NOT NULL AND public.is_workspace_member(r.workspace_id))
                  OR (r.workspace_id IS NULL AND r.user_id = auth.uid())
              )
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.workflow_runs r
            WHERE r.id = workflow_run_id
              AND (
                  (r.workspace_id IS NOT NULL AND public.is_workspace_member(r.workspace_id))
                  OR (r.workspace_id IS NULL AND r.user_id = auth.uid())
              )
        )
    );

-- 13. Policies: Workflow Approvals
DROP POLICY IF EXISTS "workflow_approvals_workspace_isolation" ON public.workflow_approvals;
CREATE POLICY "workflow_approvals_workspace_isolation" ON public.workflow_approvals
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.workflow_runs r
            WHERE r.id = workflow_run_id
              AND (
                  (r.workspace_id IS NOT NULL AND public.is_workspace_member(r.workspace_id))
                  OR (r.workspace_id IS NULL AND r.user_id = auth.uid())
              )
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.workflow_runs r
            WHERE r.id = workflow_run_id
              AND (
                  (r.workspace_id IS NOT NULL AND public.is_workspace_member(r.workspace_id))
                  OR (r.workspace_id IS NULL AND r.user_id = auth.uid())
              )
        )
    );

-- 14. Policies: Documents
DROP POLICY IF EXISTS "documents_workspace_isolation" ON public.documents;
CREATE POLICY "documents_workspace_isolation" ON public.documents
    FOR ALL TO authenticated
    USING (workspace_id IS NOT NULL AND public.is_workspace_member(workspace_id))
    WITH CHECK (workspace_id IS NOT NULL AND public.is_workspace_member(workspace_id));

-- 15. Policies: Document Chunks
DROP POLICY IF EXISTS "document_chunks_workspace_isolation" ON public.document_chunks;
CREATE POLICY "document_chunks_workspace_isolation" ON public.document_chunks
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.documents d
            WHERE d.id = document_id
              AND d.workspace_id IS NOT NULL
              AND public.is_workspace_member(d.workspace_id)
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.documents d
            WHERE d.id = document_id
              AND d.workspace_id IS NOT NULL
              AND public.is_workspace_member(d.workspace_id)
        )
    );
