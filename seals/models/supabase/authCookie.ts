import type { CookieOptions } from "@supabase/ssr";

export const AUTH_COOKIE_NAME = "wikahon-auth-session-v2";

export function isAuthCookieName(name: string): boolean {
    return name === AUTH_COOKIE_NAME || name.startsWith(`${AUTH_COOKIE_NAME}.`);
}

/** Keep sign-out deletions while making auth cookies last for the browser session. */
export function sessionCookieOptions(options: CookieOptions): CookieOptions {
    if (options.maxAge === 0) return options;
    return { ...options, maxAge: undefined, expires: undefined };
}
