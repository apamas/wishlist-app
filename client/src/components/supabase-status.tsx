import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface StatusState {
  urlExists: boolean;
  anonKeyExists: boolean;
  sessionError: string | null;
  sessionChecked: boolean;
}

export function SupabaseStatus() {
  const [status, setStatus] = useState<StatusState>({
    urlExists: false,
    anonKeyExists: false,
    sessionError: null,
    sessionChecked: false,
  });

  useEffect(() => {
    const urlExists = !!import.meta.env.VITE_SUPABASE_URL;
    const anonKeyExists = !!import.meta.env.VITE_SUPABASE_ANON_KEY;

    setStatus(s => ({ ...s, urlExists, anonKeyExists }));

    const checkSession = async () => {
      try {
        const { error } = await supabase.auth.getSession();
        setStatus(s => ({
          ...s,
          sessionError: error ? error.message : null,
          sessionChecked: true,
        }));
      } catch (e: any) {
        setStatus(s => ({
          ...s,
          sessionError: e?.message || "Unknown error",
          sessionChecked: true,
        }));
      }
    };

    checkSession();
  }, []);

  return (
    <div className="rounded-lg border border-dashed border-muted-foreground/30 p-3 text-xs text-muted-foreground" data-testid="supabase-status">
      <p className="font-semibold mb-1">Supabase Status (dev only)</p>
      <p>Env: URL {status.urlExists ? "✓" : "✗"}, ANON {status.anonKeyExists ? "✓" : "✗"}</p>
      <p>
        Session:{" "}
        {!status.sessionChecked
          ? "checking..."
          : status.sessionError
            ? `error — ${status.sessionError}`
            : "ok (no error)"}
      </p>
    </div>
  );
}
