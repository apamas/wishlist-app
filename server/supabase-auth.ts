import { createClient } from "@supabase/supabase-js";
import type { Request, Response, NextFunction } from "express";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("[Supabase Server] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY");
}

const supabaseAdmin = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export async function supabaseAuth(req: Request, res: Response, next: NextFunction) {
  if (!supabaseAdmin) {
    return res.status(500).json({ message: "Supabase not configured" });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    (req as any).user = {
      claims: {
        sub: data.user.id,
        email: data.user.email,
      },
      supabaseUser: data.user,
    };

    next();
  } catch (err) {
    console.error("[Supabase Auth] Error verifying token:", err);
    return res.status(401).json({ message: "Authentication failed" });
  }
}

export { supabaseAdmin };
