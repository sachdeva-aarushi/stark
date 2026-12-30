"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setError("Supabase Auth is not configured.");
      return;
    }

    const supabase = getSupabaseClient();
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const type = url.searchParams.get("type");
    const errDesc = url.searchParams.get("error_description");

    if (errDesc) {
      setError(errDesc);
      return;
    }

    const finalize = async () => {
      try {
        if (code) {
          const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeErr) {
            setError(exchangeErr.message);
            return;
          }
        } else {
          await supabase.auth.getSession();
        }

        if (type === "recovery") {
          router.replace("/reset-password");
        } else {
          router.replace("/dashboard");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Authentication callback failed.");
      }
    };

    finalize();
  }, [router]);

  return (
    <AuthShell>
      <div className="space-y-4 text-center py-4">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E97932]">
          STARK
        </div>
        {error ? (
          <>
            <h1 className="text-xl font-semibold text-[#252321]">
              Verification failed
            </h1>
            <p className="text-xs text-[#C0392B] bg-[#C0392B]/8 border border-[#C0392B]/25 rounded-xl p-3.5">
              {error}
            </p>
            <Link
              href="/login"
              className="inline-block w-full py-2.5 px-4 bg-[#272522] text-[#FFFFFF] text-sm font-medium rounded-xl"
            >
              Return to Sign In
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-[#252321]">
              Completing sign in...
            </h1>
            <p className="text-xs text-[#77736F]">
              Verifying your Supabase session and preparing your workspace.
            </p>
          </>
        )}
      </div>
    </AuthShell>
  );
}
