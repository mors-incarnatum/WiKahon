import { type NextRequest } from "next/server";
import { exchangeRecoveryCode } from "@/services/auth/passwordRecovery.server";

export async function GET(request: NextRequest) {
    const code = request.nextUrl.searchParams.get("code");
    let location = "/forgot-password?error=invalid-link";

    if (code && await exchangeRecoveryCode(code)) {
        location = "/reset-password";
    }

    return new Response(null, {
        status: 303,
        headers: {
            Location: location,
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
        },
    });
}
