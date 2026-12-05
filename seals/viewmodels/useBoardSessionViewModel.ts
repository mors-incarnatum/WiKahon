"use client";

import { useEffect } from "react";
import { logoutServerAction, verifySessionServerAction } from "@/app/actions/auth";
import { isSessionExpired } from "@/lib/session";
import { LOCAL_CHILD_SESSION, type AuthSession } from "@/models/auth";
import { authService } from "@/services/auth/authService";
import { createBoardStore, type BoardStore } from "@/store/useBoardStore";

const SESSION_CHECK_INTERVAL_MS = 30_000;

export function createBoardSessionStore(): BoardStore {
    return createBoardStore({
        verifySession: verifySessionServerAction,
        signOut: logoutServerAction,
    });
}

export function useBoardSessionViewModel(store: BoardStore) {
    useEffect(() => {
        let revalidating = false;
        const revalidateSession = async (forceServerCheck: boolean) => {
            if (revalidating) return;
            const s = store.getState();
            if (authService.hasPendingLogout()) {
                if (s.currentUser && s.currentUser.id !== LOCAL_CHILD_SESSION.user.id) {
                    s.handleSessionExpired();
                }
                void authService.completePendingSignOut(logoutServerAction).catch(() => undefined);
                return;
            }
            if (!s.currentUser || s.currentUser.id === LOCAL_CHILD_SESSION.user.id) return;
            const expired = isSessionExpired(s.authSessionExpiresAt);
            if (!forceServerCheck && !expired) return;

            revalidating = true;
            try {
                let nextSession: AuthSession | null = null;
                try {
                    const serverRes = await verifySessionServerAction();
                    if (serverRes?.ok && serverRes.session) {
                        nextSession = serverRes.session;
                    }
                } catch {
                    // Network/server error; fallback to browser auth client.
                }
                if (!nextSession) {
                    try {
                        nextSession = await authService.getSession();
                    } catch {
                        nextSession = null;
                    }
                }
                const latest = store.getState();
                if (authService.hasPendingLogout()) {
                    if (latest.currentUser && latest.currentUser.id !== LOCAL_CHILD_SESSION.user.id) {
                        latest.handleSessionExpired();
                    }
                    void authService.completePendingSignOut(logoutServerAction).catch(() => undefined);
                    return;
                }
                if (latest.currentUser !== s.currentUser || latest.authSessionExpiresAt !== s.authSessionExpiresAt) return;
                if (nextSession && !isSessionExpired(nextSession.expiresAt)) {
                    if (s.currentUser.id !== nextSession.user.id || latest.authSessionExpiresAt !== (nextSession.expiresAt ?? null)) {
                        latest.applyAuthSession(nextSession);
                    }
                    return;
                }
                if (!latest.currentUser || latest.currentUser.id === LOCAL_CHILD_SESSION.user.id) return;
                const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
                if (expired || !isOffline) {
                    if (isOffline && latest.currentUser.role === "CHILD") {
                        latest.enterOfflineChildMode();
                    } else {
                        latest.handleSessionExpired();
                    }
                }
            } finally {
                revalidating = false;
            }
        };

        const handleFocus = () => {
            void revalidateSession(true);
        };
        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                void revalidateSession(true);
            }
        };
        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        const intervalId = window.setInterval(() => {
            void revalidateSession(false);
        }, SESSION_CHECK_INTERVAL_MS);

        return () => {
            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.clearInterval(intervalId);
        };
    }, [store]);
}
