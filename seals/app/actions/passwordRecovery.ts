"use server";

import {
    canResetPassword as canReset,
    requestPasswordReset as requestReset,
    resetPassword as updatePassword,
} from "@/services/auth/passwordRecovery.server";

export async function requestPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
    return requestReset(email);
}

export async function canResetPassword(): Promise<boolean> {
    return canReset();
}

export async function resetPassword(password: string, confirmPassword: string): Promise<{ ok: boolean; message: string }> {
    return updatePassword(password, confirmPassword);
}
