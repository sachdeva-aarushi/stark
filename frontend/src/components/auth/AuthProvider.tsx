"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export interface StarkUser {
  id: string;
  email: string;
  name: string;
  role: string;
  workspace: string;
  workspaceId: string | null;
  token: string;
  emailConfirmed: boolean;
}

interface AuthContextValue {
  user: StarkUser | null;
  session: Session | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: string | null }>;
  signUp: (params: { email: string; password: string; fullName: string }) => Promise<{
    error: string | null;
    requiresEmailVerification: boolean;
  }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<Session | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapSupabaseUser(session: Session | null, workspaceName?: string, workspaceId?: string | null): StarkUser | null {
  if (!session?.user) return null;
  const sbUser: User = session.user;
  const meta = sbUser.user_metadata || {};
  const displayName =
    meta.full_name ||
    meta.name ||
    (sbUser.email ? sbUser.email.split("@")[0] : "Operator");

  return {
    id: sbUser.id,
    email: sbUser.email || "",
    name: displayName,
    role: sbUser.role || "authenticated",
    workspace: workspaceName || `${displayName}'s Workspace`,
    workspaceId: workspaceId ?? null,
    token: session.access_token,
    emailConfirmed: Boolean(sbUser.email_confirmed_at),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<StarkUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const configured = isSupabaseConfigured();

  const hydrateWorkspaceFromBackend = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.access_token) {
      setUser(null);
      return;
    }

    // Set immediate user state from verified Supabase session
    setUser(mapSupabaseUser(activeSession));

    try {
      const res = await fetch("/api/v1/auth/me", {
        headers: {
          Authorization: `Bearer ${activeSession.access_token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setUser(
          mapSupabaseUser(
            activeSession,
            data.active_workspace?.name,
            data.active_workspace?.id
          )
        );
      } else if (res.status === 401) {
        const supabase = getSupabaseClient();
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
      }
    } catch {
      // Keep Supabase session user if backend is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    if (!configured) {
      setIsLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        await hydrateWorkspaceFromBackend(data.session);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (event === "SIGNED_OUT" || !nextSession) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      await hydrateWorkspaceFromBackend(nextSession);
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured, hydrateWorkspaceFromBackend]);

  const signIn = useCallback(
    async (email: string, password: string, rememberMe = true): Promise<{ error: string | null }> => {
      if (!configured) {
        return { error: "Supabase authentication is not configured." };
      }
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: error.message };
      }

      if (!rememberMe && typeof window !== "undefined") {
        sessionStorage.setItem("stark_session_ephemeral", "1");
      } else if (typeof window !== "undefined") {
        sessionStorage.removeItem("stark_session_ephemeral");
      }

      setSession(data.session);
      await hydrateWorkspaceFromBackend(data.session);
      return { error: null };
    },
    [configured, hydrateWorkspaceFromBackend]
  );

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
    }: {
      email: string;
      password: string;
      fullName: string;
    }): Promise<{ error: string | null; requiresEmailVerification: boolean }> => {
      if (!configured) {
        return {
          error: "Supabase authentication is not configured.",
          requiresEmailVerification: false,
        };
      }
      const supabase = getSupabaseClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: origin ? `${origin}/auth/callback` : undefined,
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        return { error: error.message, requiresEmailVerification: false };
      }

      if (data.session) {
        setSession(data.session);
        await hydrateWorkspaceFromBackend(data.session);
        return { error: null, requiresEmailVerification: false };
      }

      return { error: null, requiresEmailVerification: true };
    },
    [configured, hydrateWorkspaceFromBackend]
  );

  const signOut = useCallback(async () => {
    if (configured) {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    router.replace("/login");
  }, [configured, router]);

  const refreshSession = useCallback(async (): Promise<Session | null> => {
    if (!configured) return null;
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) {
      setSession(null);
      setUser(null);
      return null;
    }
    setSession(data.session);
    setUser(mapSupabaseUser(data.session, user?.workspace, user?.workspaceId));
    return data.session;
  }, [configured, user?.workspace, user?.workspaceId]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isConfigured: configured,
        signIn,
        signUp,
        signOut,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(requireAuth = true) {
  const ctx = useContext(AuthContext);
  const router = useRouter();

  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  const { user, session, isLoading, isConfigured, signIn, signUp, signOut, refreshSession } = ctx;

  useEffect(() => {
    if (isLoading) return;
    if (requireAuth && !session) {
      router.replace("/login");
    } else if (!requireAuth && session) {
      router.replace("/dashboard");
    }
  }, [isLoading, requireAuth, router, session]);

  return { user, session, isLoading, isConfigured, signIn, signUp, signOut, refreshSession };
}
