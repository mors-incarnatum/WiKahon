"use client";

import Link from "next/link";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { usePasswordRecoveryViewModel } from "@/viewmodels/usePasswordRecoveryViewModel";

export default function PasswordRecoveryView({ mode, invalidLink = false, canReset = true }: {
    mode: "request" | "reset";
    invalidLink?: boolean;
    canReset?: boolean;
}) {
    const { state: s, actions: a } = usePasswordRecoveryViewModel(mode);
    const { text } = useInterfaceLanguageViewModel();
    const isRequest = mode === "request";
    const expired = !isRequest && !canReset && !s.succeeded;
    const message = s.message || (expired ? text(
        "This reset link is invalid or has expired. Request a new link.",
        "Hindi na magagamit ang link na ito. Humiling ng bagong link.",
    ) : "") || (invalidLink ? text(
        "This reset link is invalid or has expired. Request a new link below.",
        "Hindi na magagamit ang link na ito. Humiling ng bagong link sa ibaba.",
    ) : "");

    return (
        <div className="min-h-dvh flex flex-col bg-slate-200 text-slate-900">
            <header className="bg-white border-b border-slate-300 px-4 py-3">
                <div className="brand"><b>W</b> WiKahon</div>
            </header>
            <main className="flex-1 flex items-center justify-center p-4">
                <section aria-labelledby="recovery-heading" className="w-full max-w-md bg-white border border-slate-300 rounded-xl p-6 shadow-sm">
                    <h1 id="recovery-heading" className="text-xl font-bold text-slate-900">
                        {isRequest ? text("Forgot your password?", "Nakalimutan ang password?") : text("Set a new password", "Magtakda ng bagong password")}
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                        {isRequest
                            ? text("Enter your account email and we will send you a reset link.", "Ilagay ang email ng iyong account. Magpapadala kami ng link para mapalitan mo ang password.")
                            : text("Choose a new password for your account.", "Pumili ng bagong password para sa iyong account.")}
                    </p>
                    {message && (
                        <p role={s.succeeded ? "status" : "alert"} className={`mt-4 text-sm border rounded-md px-3 py-2 ${s.succeeded ? "text-emerald-900 bg-emerald-50 border-emerald-200" : "text-rose-800 bg-rose-50 border-rose-200"}`}>
                            {message}
                        </p>
                    )}
                    {!s.succeeded && !expired && (
                        <form method="post" className="mt-5 space-y-4" onSubmit={e => { e.preventDefault(); void a.submit(); }}>
                            {isRequest ? (
                                <label className="block text-sm font-semibold text-slate-800">
                                    Email
                                    <input type="email" name="email" autoComplete="email" required value={s.email} onChange={e => a.setEmail(e.target.value)} placeholder="guardian@example.com" className="mt-1 w-full px-3 py-2 border border-slate-400 rounded-md bg-white text-slate-900 font-normal" />
                                </label>
                            ) : (
                                <>
                                    <label className="block text-sm font-semibold text-slate-800">
                                        {text("New password (min 8 chars, letter & number)", "Bagong password (8 character o higit pa, may titik at numero)")}
                                        <input type="password" name="password" autoComplete="new-password" required value={s.password} onChange={e => a.setPassword(e.target.value)} className="mt-1 w-full px-3 py-2 border border-slate-400 rounded-md bg-white text-slate-900 font-normal" />
                                    </label>
                                    <label className="block text-sm font-semibold text-slate-800">
                                        {text("Confirm new password", "Kumpirmahin ang bagong password")}
                                        <input type="password" name="confirmPassword" autoComplete="new-password" required value={s.confirmPassword} onChange={e => a.setConfirmPassword(e.target.value)} className="mt-1 w-full px-3 py-2 border border-slate-400 rounded-md bg-white text-slate-900 font-normal" />
                                    </label>
                                </>
                            )}
                            <button type="submit" disabled={s.isSubmitting} className="primary w-full py-2.5 px-4 rounded-md font-semibold text-sm border">
                                {s.isSubmitting ? text("Please wait…", "Sandali lang…") : isRequest ? text("Send reset link", "Ipadala ang link") : text("Update password", "Palitan ang password")}
                            </button>
                        </form>
                    )}
                    {expired && <p className="mt-5 text-sm text-center"><Link href="/forgot-password" className="font-semibold text-blue-700 hover:underline">{text("Request a new reset link", "Humiling ng bagong link")}</Link></p>}
                    <p className="mt-5 text-sm text-center">
                        <Link href="/login" className="font-semibold text-blue-700 hover:underline">{text("Back to sign in", "Bumalik sa pag-log in")}</Link>
                    </p>
                </section>
            </main>
        </div>
    );
}
