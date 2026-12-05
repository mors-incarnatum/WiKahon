import { NextResponse, type NextRequest } from "next/server";
import { sessionCookieOptions } from "@/models/supabase/authCookie";
import { refreshProxySession } from "@/services/auth/proxySession.server";

const SESSION_COOKIE_NAME = "wikahon_session";

/** Refreshes Supabase Auth session cookies without blocking or redirecting /board offline routes. */
export async function proxy(request: NextRequest) {
    let response = NextResponse.next({
        request,
    });

    await refreshProxySession({
        readCookies() {
            return request.cookies.getAll();
        },
        writeCookies(cookiesToSet, headers) {
            for (const { name, value } of cookiesToSet) {
                request.cookies.set(name, value);
            }
            response = NextResponse.next({
                request,
            });
            for (const { name, value, options } of cookiesToSet) {
                response.cookies.set(name, value, sessionCookieOptions(options));
            }
            for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
        },
    });

    if (request.cookies.has(SESSION_COOKIE_NAME)) {
        response.cookies.delete(SESSION_COOKIE_NAME);
    }

    response.headers.set("Cache-Control", "private, no-store");
    return response;
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon\\.ico|sw\\.js|symbols/|gifs/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|avif)$).*)",
    ],
};
