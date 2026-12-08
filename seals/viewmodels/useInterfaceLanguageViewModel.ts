"use client";

import { useSyncExternalStore } from "react";

type InterfaceLanguage = "en" | "fil";

const STORAGE_KEY = "wikahon-interface-language-v1";
const DEFAULT_LANGUAGE: InterfaceLanguage = "en";
const listeners = new Set<() => void>();
let currentLanguage: InterfaceLanguage | undefined;

const translations = {
    en: (english: string, _filipino: string) => english,
    fil: (_english: string, filipino: string) => filipino,
};

function readLanguage(): InterfaceLanguage {
    if (currentLanguage !== undefined) return currentLanguage;
    try {
        if (window.localStorage.getItem(STORAGE_KEY) === "fil") {
            currentLanguage = "fil";
            return currentLanguage;
        }
    } catch {
        // The preference can still be changed for the current session.
    }
    currentLanguage = DEFAULT_LANGUAGE;
    return currentLanguage;
}

function notifyListeners() {
    for (const listener of listeners) listener();
}

function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    currentLanguage = undefined;
    notifyListeners();
}

function subscribe(listener: () => void) {
    if (listeners.size === 0) window.addEventListener("storage", handleStorage);
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
    };
}

function setLanguage(language: InterfaceLanguage) {
    currentLanguage = language;
    try {
        window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
        // Keep the preference for the current session when persistent storage is unavailable.
    }
    notifyListeners();
}

function getServerLanguage() {
    return DEFAULT_LANGUAGE;
}

export function useInterfaceLanguageViewModel() {
    const language = useSyncExternalStore(subscribe, readLanguage, getServerLanguage);
    return { language, setLanguage, text: translations[language] };
}
