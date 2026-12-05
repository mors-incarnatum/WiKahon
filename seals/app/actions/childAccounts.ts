"use server";

import {
    listProvisionedChildAccountsService,
    provisionChildAccountService,
    updateChildAccountService,
    resetChildPasswordService,
    removeChildProfileAccessService,
    deleteChildAccountService,
} from "@/services/auth/childAccounts.server";

export async function listProvisionedChildAccountsServerAction(): ReturnType<typeof listProvisionedChildAccountsService> {
    return listProvisionedChildAccountsService();
}

export async function provisionChildAccountServerAction(
    input: Parameters<typeof provisionChildAccountService>[0],
): ReturnType<typeof provisionChildAccountService> {
    return provisionChildAccountService(input);
}

export async function updateChildAccountServerAction(
    input: Parameters<typeof updateChildAccountService>[0],
): ReturnType<typeof updateChildAccountService> {
    return updateChildAccountService(input);
}

export async function resetChildPasswordServerAction(
    input: Parameters<typeof resetChildPasswordService>[0],
): ReturnType<typeof resetChildPasswordService> {
    return resetChildPasswordService(input);
}

export async function removeChildProfileAccessServerAction(
    input: Parameters<typeof removeChildProfileAccessService>[0],
): ReturnType<typeof removeChildProfileAccessService> {
    return removeChildProfileAccessService(input);
}

export async function deleteChildAccountServerAction(
    input: Parameters<typeof deleteChildAccountService>[0],
): ReturnType<typeof deleteChildAccountService> {
    return deleteChildAccountService(input);
}
