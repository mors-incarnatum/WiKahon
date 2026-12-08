"use client";

import type { CSSProperties } from "react";
import { useBoardGridViewModel } from "@/viewmodels/useBoardGridViewModel";
import { useEditContext } from "@/viewmodels/useEditModeViewModel";
import TileButton from "./TileButton";
import TileActionMenu from "./TileActionMenu";
import TileEditor from "./TileEditor";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { getCatalogDisplayName, getFolderDisplayLabel } from "@/lib/catalogDisplayNames";

export default function BoardGrid({ boardId }: { boardId: string }) {
    const edit = useEditContext();
    const { language, text } = useInterfaceLanguageViewModel();
    const { state: s, actions: a, scrollRef } = useBoardGridViewModel(boardId, edit.state.isEditMode);

    const tileWidth = s.appearance.tileWidth ?? 50;
    const tileHeight = s.appearance.tileHeight ?? 50;
    let targetLabel = text("Tile", "Tile");
    if (s.targetTile) {
        targetLabel = getFolderDisplayLabel(s.targetTile, s.boards[s.targetTile.targetBoardId ?? ""], language);
    }

    const boardSizeStyle = {
        "--tile-width-scale": s.automatic ? 1 : tileWidth / 50,
        "--tile-height-scale": s.automatic ? 1 : tileHeight / 50,
    } as CSSProperties;

    return (
        <>
            <div
                ref={scrollRef}
                className={s.automatic ? "board-scroll board-scroll-automatic" : "board-scroll"}
                role="region"
                aria-label={text("Scrollable communication board", "Board ng komunikasyon na maaaring i-scroll")}
                tabIndex={0}
                style={boardSizeStyle}
                onScroll={a.onScroll}
                onKeyDown={a.onKeyDown}
            >
                {s.grouped ? (
                    <div className="flex flex-col gap-4 p-2">
                        {s.groups.map(group => (
                            <section key={group.label} aria-label={group.label}>
                                <h3 className="mb-2 text-sm font-bold">{group.label}</h3>
                                <div className={`board-grid gap-${s.appearance.gridGap}`} style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gridAutoRows: "110px", containerType: "inline-size", touchAction: "pan-x pan-y" }}>
                                    {group.cells.map(c => (
                                        <div key={`${c.sourcePage}/${c.key}`} data-group-tile-id={c.tile?.id} data-source-page={c.sourcePage} data-cell={c.key}>
                                            <TileButton tile={c.tile} hidden={false} editing={edit.state.isEditMode} moving={false}
                                                color={s.boards[c.tile?.categoryId ?? ""]?.colorKey ?? "slate"} boards={s.boards}
                                                boardId={boardId} appearance={s.appearance} onEdit={() => a.open(c.key, c.sourcePage)} />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        ))}
                        {s.groups.length === 0 && <p>{text("No visible tiles on Home.", "Walang nakikitang tile sa Tahanan.")}</p>}
                        {edit.state.isEditMode && (
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => a.setAddingWords(true)}
                                    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                                >
                                    {text("+ Add words", "+ Magdagdag ng mga salita")}
                                </button>
                                <p className="text-xs text-slate-600">
                                    {text("Switch to Saved grid in Board Layout to move or unhide hidden tiles.", "Piliin ang Naka-save na grid sa Ayos ng Board upang ilipat o ipakita ang mga nakatagong tile.")}
                                </p>
                            </div>
                        )}
                    </div>
                ) : s.pages.map(p => (
                    <section key={p.page} className="board-page" data-board-page={p.page}>
                        <div
                            className={`board-grid gap-${s.appearance.gridGap}`}
                            role="group"
                            aria-label={text(`${s.board && getCatalogDisplayName(s.board, language)} page ${p.page + 1} tiles, ${s.rows} rows, ${s.cols} columns`, `Mga tile sa ${s.board && getCatalogDisplayName(s.board, language)} pahina ${p.page + 1}, ${s.rows} hanay at ${s.cols} kolum`)}
                            style={{
                                gridTemplateColumns: `repeat(${s.cols}, minmax(0, 1fr))`,
                                gridTemplateRows: `repeat(${s.rows}, minmax(0, 1fr))`,
                                touchAction: "pan-x pan-y",
                            }}
                        >
                            {p.cells.map(c => (
                                <TileButton
                                    key={`${c.sourcePage}/${c.key}`}
                                    tile={c.tile}
                                    hidden={!!c.placement?.hidden}
                                    editing={edit.state.isEditMode}
                                    moving={s.moving === c.key && s.movingPage === c.sourcePage}
                                    color={s.boards[c.tile?.categoryId ?? ""]?.colorKey ?? "slate"}
                                    boards={s.boards}
                                    boardId={boardId}
                                    appearance={s.appearance}
                                    onEdit={() => a.open(c.key, c.sourcePage)}
                                    onMove={
                                        s.moving && edit.state.isEditMode
                                            ? () => a.moveTo(c.key, c.sourcePage)
                                            : undefined
                                    }
                                />
                            ))}
                        </div>
                    </section>
                ))}
            </div>

            {!s.grouped && <div
                className="board-page-indicator"
                aria-live="polite"
                style={
                    edit.state.isEditMode && !s.automatic
                        ? { pointerEvents: "auto", display: "inline-flex", alignItems: "center", gap: 8 }
                        : undefined
                }
            >
                <span>
                    {text("Page", "Pahina")} {s.page + 1} / {s.pageCount}
                </span>
                {edit.state.isEditMode && !s.automatic && (
                    <button
                        type="button"
                        onClick={a.addPage}
                        className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-bold text-slate-700"
                    >
                        {text("+ Add page", "+ Magdagdag ng pahina")}
                    </button>
                )}
            </div>}

            {s.pinEnabled && <p role="status" className="sr-only">{s.pinStatus}</p>}
            {s.moving && (
                <p role="status">
                    {text("Choose a destination slot (scroll for other pages) · Escape to cancel", "Pumili ng paglilipatan (mag-scroll para sa ibang pahina) · Pindutin ang Escape upang magkansela")}
                </p>
            )}

            {s.overflow > 0 && edit.state.isEditMode && (
                <p>
                    {text(`${s.overflow} tiles outside this layout. Enlarge in Settings or`, `${s.overflow} tile ang wala sa layout na ito. Palakihin sa Mga Setting o`)}{" "}
                    <button type="button" onClick={a.reflow}>
                        {text("Reflow", "Ayusing muli")}
                    </button>
                </p>
            )}

            {s.target && !s.editor && edit.state.isEditMode && (
                <TileActionMenu
                    label={targetLabel}
                    hidden={!!s.placement?.hidden}
                    canPin={s.pinEnabled && s.targetTile?.kind === "word"}
                    pinned={s.isTargetPinned}
                    onClose={a.close}
                    onEdit={() => a.setEditor("edit")}
                    onReplace={() => a.setEditor("replace")}
                    onMove={s.grouped ? undefined : a.startMove}
                    onHide={a.toggleHidden}
                    onTogglePin={a.togglePinTarget}
                    onRemove={a.remove}
                />
            )}

            {s.target && s.editor && edit.state.isEditMode && (
                <TileEditor
                    boardId={boardId}
                    page={s.targetPage}
                    cell={s.target}
                    tile={s.editor === "edit" ? s.targetTile : undefined}
                    onClose={a.close}
                    onSaved={s.grouped ? a.revealSaved : undefined}
                    showDestination={s.grouped}
                />
            )}
            {s.grouped && s.addingWords && edit.state.isEditMode && (
                <TileEditor boardId={boardId} multi showDestination onClose={() => a.setAddingWords(false)} onSaved={a.revealSaved} />
            )}
        </>
    );
}
