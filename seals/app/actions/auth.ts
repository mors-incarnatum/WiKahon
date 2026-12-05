"use server";

import type { AuthSession } from "@/models/auth";
import type { UserRole } from "@/models/user";
import {
    loginServerAction as login,
    signupServerAction as signup,
    resendConfirmationEmailServerAction as resendConfirmation,
    logoutServerAction as logout,
    verifySessionServerAction as verifySession,
    type AuthActionResponse,
} from "@/services/auth/serverAuth.server";

export type { AuthActionResponse } from "@/services/auth/serverAuth.server";

export async function loginServerAction(input: {
    identifier: string;
    password: string;
}): Promise<AuthActionResponse> {
    return login(input);
}

export async function signupServerAction(input: {
    name: string;
    username: string;
    email?: string;
    role?: UserRole;
    password: string;
    confirmPassword: string;
}): Promise<AuthActionResponse> {
    return signup(input);
}

export async function resendConfirmationEmailServerAction(email: string): Promise<AuthActionResponse> {
    return resendConfirmation(email);
}

export async function logoutServerAction(): Promise<{ ok: boolean }> {
    return logout();
}

export async function verifySessionServerAction(): Promise<{ ok: boolean; session: AuthSession | null }> {
    return verifySession();
}
