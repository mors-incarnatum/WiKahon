"use client";

import { useSyncExternalStore } from "react";

export type HomeLayoutPreference = "saved" | "color";

const memoryPreferences = new Map<string, HomeLayoutPreference>();
const listeners = new Set<() => void>();

export function getHomeLayoutKey(userId: string, profileId: string): string {
    return JSON.stringify(["wikahon-home-layout-v1", userId, profileId]);
}

export function readHomeLayoutPreference(userId: string, profileId: string): HomeLayoutPreference {
    if (typeof window === "undefined") return "saved";
    const key = getHomeLayoutKey(userId, profileId);
    const cached = memoryPreferences.get(key);
    if (cached) return cached;
    try {
        return window.localStorage.getItem(key) === "color" ? "color" : "saved";
    } catch {
        return "saved";
    }
}

export function writeHomeLayoutPreference(
    userId: string,
    profileId: string,
    value: HomeLayoutPreference,
): void {
    const key = getHomeLayoutKey(userId, profileId);
    memoryPreferences.set(key, value);
    if (typeof window !== "undefined") {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            // Storage can be unavailable offline.
        }
    }
    for (const listener of listeners) {
        listener();
    }
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    const onStorage = () => listener();
    if (typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
    }
    return () => {
        listeners.delete(listener);
        if (typeof window !== "undefined") {
            window.removeEventListener("storage", onStorage);
        }
    };
}

export function useHomeLayoutPreference(userId: string, profileId: string): HomeLayoutPreference {
    return useSyncExternalStore(
        subscribe,
        () => readHomeLayoutPreference(userId, profileId),
        () => "saved",
    );
}
