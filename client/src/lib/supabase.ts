import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let supabase: SupabaseClient;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "[Supabase] Missing env vars:",
    !supabaseUrl ? "VITE_SUPABASE_URL" : "",
    !supabaseAnonKey ? "VITE_SUPABASE_ANON_KEY" : ""
  );
  supabase = new Proxy({} as SupabaseClient, {
    get: (_target, prop) => {
      if (prop === "auth") {
        return {
          getSession: async () => ({ data: { session: null }, error: { message: "Supabase not configured" } }),
          signUp: async () => ({ data: null, error: { message: "Supabase not configured" } }),
        };
      }
      if (prop === "from") {
        return () => ({
          select: () => ({ limit: async () => ({ data: null, error: { message: "Supabase not configured" } }) }),
        });
      }
      return undefined;
    },
  });
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

export { supabase };
