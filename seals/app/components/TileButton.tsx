"use client";
/* Animated local symbols intentionally use img to preserve GIF playback when explicitly enabled. */
import { useContext, type CSSProperties } from "react";
import { resolveBoardTileColor, type Tile, type ColorKey, type CatalogBoard } from "@/lib/board";
import { palette } from "@/app/theme";
import type { BoardData } from "@/models/boardData";
import { ChatDraftContext } from "@/viewmodels/useChatDraftViewModel";
import { useTileInteractionViewModel } from "@/viewmodels/useTileInteractionViewModel";
import { useMediaUrl } from "@/viewmodels/useMediaUrl";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { getFolderDisplayLabel } from "@/lib/catalogDisplayNames";

export function TileVisual({
    tile,
    color = "slate",
    appearance,
    displayLabel,
}: {
    tile: Tile;
    color?: ColorKey;
    appearance?: BoardData["tileAppearance"];
    displayLabel?: string;
}) {
    const { src, missingMedia } = useMediaUrl(tile.iconName, tile.mediaId);
    const { text } = useInterfaceLanguageViewModel();
    const p = palette[color] ?? palette.slate;
    return (
        <span
            className={`tile-content label-${appearance?.labelPosition ?? "bottom"} font-${appearance?.fontScale ?? "md"} icon-${appearance?.iconScale ?? "md"}`}
            style={{ backgroundColor: p.surface, borderColor: p.border, color: p.text,
                "--tile-bg": p.bg, "--tile-surface": p.surface,
                "--tile-border": p.border, "--tile-text": p.text } as CSSProperties}
        >
            {tile.kind === "folder" && (
                <span className="folder-badge" aria-hidden="true">
                    ▰
                </span>
            )}
            {appearance?.showIcons !== false && tile.iconName === "speech" && !tile.mediaId && (
                <span aria-hidden="true" className="speech-symbol">
                    💬
                </span>
            )}
            {appearance?.showIcons !== false && src && <img src={src} alt="" draggable={false} />}
            <span className={`tile-label font-aac ${!src || appearance?.showIcons === false ? "text-only" : ""}`}>
                {displayLabel ?? tile.label}
                {missingMedia && <span className="sr-only">{text(" (photo unavailable)", " (hindi makita ang larawan)")}</span>}
            </span>
        </span>
    );
}

export default function TileButton({
    tile,
    hidden,
    editing,
    moving,
    color,
    boards,
    boardId,
    appearance,
    onEdit,
    onMove,
}: {
    tile?: Tile;
    hidden: boolean;
    editing: boolean;
    moving: boolean;
    color: ColorKey;
    boards?: Record<string, Pick<CatalogBoard, "colorKey">>;
    boardId?: string;
    appearance: BoardData["tileAppearance"];
    onEdit: () => void;
    onMove?: () => void;
}) {
    const { colorSystem, allBoards, ...events } = useTileInteractionViewModel(tile, hidden, onEdit, onMove, boardId);
    const chatDraft = useContext(ChatDraftContext);
    const { language, text } = useInterfaceLanguageViewModel();
    const isSelectingForChat = Boolean(chatDraft?.state.isComposing);
    const selectedCount =
        isSelectingForChat && tile && tile.kind === "word" && !hidden
            ? (chatDraft?.state.selectedTileCounts[tile.id] ?? 0)
            : 0;
    const isChatSelected = selectedCount > 0;
    const actualColor = boards
        ? resolveBoardTileColor(tile, allBoards, appearance.colorMode, colorSystem, boardId)
        : appearance.colorMode === "neutral"
          ? "slate"
          : tile?.colorKey ?? color;

    const effectiveEditing = editing && !isSelectingForChat;
    const isInactiveSlot = !effectiveEditing && (!tile || hidden);
    let displayLabel = "";
    if (tile) displayLabel = getFolderDisplayLabel(tile, allBoards[tile.targetBoardId ?? ""], language);

    return (
        <button
            type="button"
            {...events}
            className={`aac-tile ${hidden ? "hidden-tile" : ""} ${moving && !isSelectingForChat ? "moving-tile" : ""} ${isChatSelected ? "chat-selected-tile" : ""}`}
            tabIndex={isInactiveSlot ? -1 : undefined}
            aria-pressed={isSelectingForChat && tile?.kind === "word" && !hidden ? isChatSelected : undefined}
            aria-label={
                hidden && !effectiveEditing
                    ? text("Empty slot", "Bakanteng puwesto")
                    : tile
                      ? `${tile.kind === "folder" ? text("Open folder: ", "Buksan ang folder: ") : ""}${displayLabel}${hidden ? text(" (hidden)", " (nakatago)") : ""}${isChatSelected ? text(`, selected (${selectedCount})`, `, napili (${selectedCount})`) : ""}${effectiveEditing ? text(", edit tile", ", baguhin ang tile") : ""}`
                      : effectiveEditing
                        ? text("Add tile", "Magdagdag ng tile")
                        : text("Empty slot", "Bakanteng puwesto")
            }
            aria-disabled={isInactiveSlot && (!onMove || isSelectingForChat)}
        >
            {tile && (!hidden || effectiveEditing) ? (
                <div className="relative h-full w-full">
                    <TileVisual tile={tile} color={actualColor} appearance={appearance} displayLabel={displayLabel} />
                    {isChatSelected && (
                        <span className="chat-tile-badge" aria-hidden="true">
                            {selectedCount > 1 ? selectedCount : (
                                <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="m5 12 4 4L19 6" />
                                </svg>
                            )}
                        </span>
                    )}
                </div>
            ) : (
                <span aria-hidden="true" className="empty-slot">
                    {effectiveEditing || (onMove && !isSelectingForChat) ? "+" : ""}
                </span>
            )}
        </button>
    );
}
