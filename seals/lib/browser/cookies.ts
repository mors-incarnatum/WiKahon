export function readBrowserCookies(): string {
    if (typeof document === "undefined") return "";
    return document.cookie;
}

export function writeBrowserCookie(value: string): void {
    if (typeof document !== "undefined") document.cookie = value;
}
