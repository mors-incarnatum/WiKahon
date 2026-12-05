import type { ColorKey } from "@/lib/board";

export function homeColorLabel(color: ColorKey): string {
    return color === "emerald" ? "Green" : color[0].toUpperCase() + color.slice(1);
}
