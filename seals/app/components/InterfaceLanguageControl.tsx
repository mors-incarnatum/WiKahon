"use client";

import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";

export default function InterfaceLanguageControl({ variant = "settings" }: { variant?: "settings" | "auth" }) {
    const { language, setLanguage, text } = useInterfaceLanguageViewModel();
    let labelClassName: string | undefined;
    let selectClassName: string | undefined;
    let labelTextClassName = "sr-only";
    if (variant === "auth") {
        labelClassName = "block text-left text-sm font-semibold text-slate-800";
        selectClassName = "mt-1.5 w-full min-w-0 rounded-md border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10";
        labelTextClassName = "";
    }

    return (
        <label className={labelClassName}>
            <span className={labelTextClassName}>{text("Language", "Wika")}</span>
            <select
                value={language}
                onChange={event => {
                    const value = event.currentTarget.value;
                    if (value === "en" || value === "fil") setLanguage(value);
                }}
                className={selectClassName}
            >
                <option lang="en" value="en">English</option>
                <option lang="fil" value="fil">Filipino</option>
            </select>
        </label>
    );
}
