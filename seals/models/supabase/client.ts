import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { readBrowserCookies, writeBrowserCookie } from "@/lib/browser/cookies";
import type { BoardSupabaseClient } from "./contracts";
import type { Database } from "./database.types";
import { AUTH_COOKIE_NAME, sessionCookieOptions } from "./authCookie";

export type { BoardSupabaseClient } from "./contracts";

let browserClient: BoardSupabaseClient | undefined;

/** Call from the browser after opting into cloud features. No client is created on import. */
export function getSupabaseBrowserClient(): BoardSupabaseClient | null {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return null;

    if (typeof window === "undefined") {
        return createClient<Database>(url, key);
    }

    browserClient ??= createBrowserClient<Database>(url, key, {
        cookieOptions: { name: AUTH_COOKIE_NAME, secure: process.env.NODE_ENV === "production" },
        auth: { detectSessionInUrl: false },
        cookies: {
            getAll() {
                return parseCookieHeader(readBrowserCookies());
            },
            setAll(cookiesToSet) {
                for (const { name, value, options } of cookiesToSet) {
                    writeBrowserCookie(serializeCookieHeader(name, value, sessionCookieOptions(options)));
                }
            },
        },
    });
    return browserClient;
}
