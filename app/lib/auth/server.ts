import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";

/**
 * Supabase client bound to the signed-in admin's session cookie. Requests made with it
 * run as that user, so row-level security (supabase/admin.sql) decides what they can do.
 */
export async function createSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The proxy
          // (proxy.ts) refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

/**
 * Who is making the request. getUser() verifies the token with Supabase (unlike reading the
 * cookie), and is_admin() checks for the "superadmin" role in the
 * user's app metadata (supabase/admin.sql).
 */
export async function getAdmin() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "signed-out" as const };
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) return { status: "not-admin" as const, user };
  return { status: "admin" as const, supabase, user };
}

/** For admin pages: the admin, or a redirect (login when signed out, /admin/denied otherwise). */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (admin.status === "signed-out") redirect("/admin/login");
  if (admin.status === "not-admin") redirect("/admin/denied");
  return admin;
}
