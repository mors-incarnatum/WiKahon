import "server-only";

import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { AUTH_COOKIE_NAME, isAuthCookieName } from "@/models/supabase/authCookie";
import type { Database } from "@/models/supabase/database.types";

export async function refreshProxySession(cookies: {
    readCookies: () => Array<{ name: string; value: string }>;
    writeCookies: SetAllCookies;
}): Promise<void> {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const hasSupabaseAuthCookie = cookies.readCookies()
        .some((cookie) => isAuthCookieName(cookie.name));

    if (!url || !key || !hasSupabaseAuthCookie) return;

    const supabase = createServerClient<Database>(url, key, {
        cookieOptions: { name: AUTH_COOKIE_NAME, secure: process.env.NODE_ENV === "production" },
        cookies: {
            getAll: cookies.readCookies,
            setAll: cookies.writeCookies,
        },
    });

    try {
        await supabase.auth.getUser();
    } catch {
        // Offline mode or transient network failures must never block app-shell rendering.
    }
}
