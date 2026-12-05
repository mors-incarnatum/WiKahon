import type { Tile } from "@/lib/board";

const DEFAULT_PINNED_TILE_IDS = ["n-5", "n-3", "n-1", "p-4", "f-1"];

/** Undefined means an untouched profile; an explicit empty list stays empty. */
export function getEffectivePinnedTileIds(
    pinnedTileIds: string[] | undefined,
    tiles: Record<string, Tile>,
): string[] {
    const ids = pinnedTileIds ?? DEFAULT_PINNED_TILE_IDS;
    return [...new Set(ids.filter(id => tiles[id]?.kind === "word"))];
}
