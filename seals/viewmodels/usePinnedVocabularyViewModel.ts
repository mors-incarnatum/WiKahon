"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { resolveBoardTileColor, type Tile } from "@/lib/board";
import { getEffectivePinnedTileIds } from "@/lib/pinnedVocabulary";
import { useBoardStore } from "@/store/BoardProvider";
import { useChatDraftContext } from "./useChatDraftViewModel";
import { useEditContext } from "./useEditModeViewModel";
import { useSentenceContext } from "./useBoardShellViewModel";
import { useInterfaceLanguageViewModel } from "./useInterfaceLanguageViewModel";

export function usePinnedVocabularyViewModel(isComposing: boolean) {
    const { text } = useInterfaceLanguageViewModel();
    const tiles = useBoardStore(s => s.tiles);
    const boards = useBoardStore(s => s.boards);
    const appearance = useBoardStore(s => s.tileAppearance);
    const colorSystem = useBoardStore(s => s.colorSystem);
    const ids = useBoardStore(s => s.experimentalData?.pinnedTileIds);
    const enabled = useBoardStore(s => s.featureFlags?.pinnedVocabulary ?? false);
    const togglePinnedTile = useBoardStore(s => s.togglePinnedTile);
    const profileId = useBoardStore(s => s.activeProfileId);
    const currentUser = useBoardStore(s => s.currentUser);
    const edit = useEditContext();
    const sentence = useSentenceContext();
    const chat = useChatDraftContext();
    const scope = JSON.stringify([currentUser?.id, profileId]);
    const [panel, setPanel] = useState<{ scope: string; open: boolean; status: string }>({ scope, open: false, status: "" });
    const pinButtons = useRef<Record<string, HTMLButtonElement | null>>({});
    const closeButton = useRef<HTMLButtonElement>(null);
    const pendingFocus = useRef<string | null | undefined>(undefined);
    const currentPanel = panel.scope === scope ? panel : { scope, open: false, status: "" };
    const canManage = enabled && edit.state.isGuardian && edit.state.isEditMode && !isComposing;

    const effectiveIds = getEffectivePinnedTileIds(ids, tiles);
    const pinnedTiles = effectiveIds.map(id => tiles[id]);
    useLayoutEffect(() => {
        if (pendingFocus.current === undefined) return;
        const next = pendingFocus.current;
        pendingFocus.current = undefined;
        (next ? pinButtons.current[next] : closeButton.current)?.focus();
    }, [ids]);
    return {
        state: { enabled, canManage, open: canManage && currentPanel.open, pinnedTiles, status: currentPanel.status },
        actions: {
            registerPinButton: (id: string, node: HTMLButtonElement | null) => { pinButtons.current[id] = node; },
            registerCloseButton: (node: HTMLButtonElement | null) => { closeButton.current = node; },
            toggleManage: () => { if (canManage) setPanel({ ...currentPanel, open: !currentPanel.open }); },
            closeManage: () => setPanel({ ...currentPanel, open: false }),
            activate: (tile: Tile) => isComposing
                ? chat.actions.selectTile(tile)
                : sentence.actions.onTileActivate(tile),
            color: (tile: Tile) => resolveBoardTileColor(tile, boards, appearance.colorMode, colorSystem),
            togglePin: (tile: Tile) => {
                if (!canManage) return;
                const wasPinned = effectiveIds.includes(tile.id);
                if (togglePinnedTile(tile.id)) {
                    pendingFocus.current = effectiveIds[effectiveIds.indexOf(tile.id) + 1] ?? null;
                    setPanel({ ...currentPanel, status: wasPinned ? text(`${tile.label} unpinned.`, `Naalis sa naka-pin ang ${tile.label}.`) : text(`${tile.label} pinned.`, `Naka-pin ang ${tile.label}.`) });
                    edit.actions.touchActivity();
                } else {
                    setPanel({ ...currentPanel, status: text(`Could not change pin for ${tile.label}.`, `Hindi mabago ang pagkaka-pin ng ${tile.label}.`) });
                }
            },
        },
    };
}
