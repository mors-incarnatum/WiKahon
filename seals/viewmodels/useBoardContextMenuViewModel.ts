"use client";

import { useRef } from "react";

type Point = { x: number; y: number };

function isBoardTarget(target: EventTarget | null) {
    if (!(target instanceof Element)) return false;
    const control = target.closest("button, a, input, select, textarea, [role='button'], [contenteditable='true']");
    return !control || control.classList.contains("aac-tile");
}

/** Distinguish a touch hold from a mouse or keyboard request for the catalog wheel. */
export function useBoardContextMenuViewModel({
    canOpen,
    onOpen,
}: {
    canOpen: boolean;
    onOpen: (point: Point) => void;
}) {
    const lastPointer = useRef<{ type: string; at: number; target: EventTarget | null } | null>(null);

    return {
        onPointerDownCapture: (event: React.PointerEvent) => {
            const native = event.nativeEvent as PointerEvent & { sourceCapabilities?: { firesTouchEvents?: boolean } | null };
            lastPointer.current = {
                type: native.sourceCapabilities?.firesTouchEvents ? "touch" : event.pointerType,
                at: Date.now(),
                target: event.target,
            };
        },
        onContextMenu: (event: React.MouseEvent) => {
            if (!isBoardTarget(event.target)) return;
            const native = event.nativeEvent as MouseEvent & {
                pointerType?: string;
                sourceCapabilities?: { firesTouchEvents?: boolean } | null;
            };
            const last = lastPointer.current;
            const lastTile = last?.target instanceof Element ? last.target.closest(".aac-tile") : null;
            const eventTile = event.target instanceof Element ? event.target.closest(".aac-tile") : null;
            const sameTarget = Boolean(lastTile && lastTile === eventTile) ||
                (last?.target instanceof Node && event.target instanceof Node &&
                    (last.target === event.target || last.target.contains(event.target) || event.target.contains(last.target)));
            const recent = last && sameTarget && Date.now() - last.at < 5000 ? last.type : undefined;
            const source = native.sourceCapabilities?.firesTouchEvents || recent === "touch"
                ? "touch"
                : native.pointerType || recent;
            if (source === "touch" || source === "pen") {
                event.preventDefault();
                return;
            }
            if (!canOpen || source !== "mouse" || event.button !== 2) return;
            event.preventDefault();
            onOpen({ x: event.clientX, y: event.clientY });
        },
        onKeyDown: (event: React.KeyboardEvent) => {
            if (!canOpen || !isBoardTarget(event.target)) return;
            if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
            event.preventDefault();
            onOpen({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
        },
    };
}


