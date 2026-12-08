"use client";

import { useEffect } from "react";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";

export default function InterfaceDocumentLanguage() {
    const { language } = useInterfaceLanguageViewModel();

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    return null;
}
