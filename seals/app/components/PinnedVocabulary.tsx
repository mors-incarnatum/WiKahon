"use client";

import type { ColorKey, Tile } from "@/lib/board";
import { palette } from "@/app/theme";
import { useMediaUrl } from "@/viewmodels/useMediaUrl";
import { usePinnedVocabularyViewModel } from "@/viewmodels/usePinnedVocabularyViewModel";
import Modal from "./Modal";

function PinnedTile({ tile, color, onActivate }: { tile: Tile; color: ColorKey; onActivate: () => void }) {
    const { src, missingMedia } = useMediaUrl(tile.iconName, tile.mediaId);
    return (
        <button type="button" className="pinned-tile"
            style={{ backgroundColor: palette[color].surface, borderColor: palette[color].border, color: palette[color].text }}
            onClick={onActivate} aria-label={`${tile.label}${missingMedia ? ", photo unavailable" : ""}`}>
            {tile.iconName === "speech" && !tile.mediaId && <span aria-hidden="true">💬</span>}
            {src && (
                // Local board photos can use device-only blob URLs.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" draggable={false} width={32} height={32} />
            )}
            {tile.label}
        </button>
    );
}

export default function PinnedVocabulary({ isComposing }: { isComposing: boolean }) {
    const vm = usePinnedVocabularyViewModel(isComposing);
    if (!vm.state.enabled || (!vm.state.canManage && vm.state.pinnedTiles.length === 0)) return null;
    return (
        <section aria-label="Pinned words">
            <nav className="pinned-vocabulary" aria-label="Pinned core vocabulary">
                {vm.state.canManage && (
                    <button type="button" className="min-h-11 shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2"
                        onClick={vm.actions.toggleManage} aria-haspopup="dialog">Manage pinned words</button>
                )}
                {vm.state.pinnedTiles.length > 0 && <span className="text-xs font-semibold text-slate-600 mr-1">Pinned:</span>}
                {vm.state.pinnedTiles.map(tile => <PinnedTile key={tile.id} tile={tile} color={vm.actions.color(tile)} onActivate={() => vm.actions.activate(tile)} />)}
            </nav>
            {vm.state.open && <Modal label="Manage pinned words" onClose={() => vm.actions.closeManage()} className="editor-modal small-modal">
                <h2>Manage pinned words</h2>
                <p className="sr-only" role="status" aria-live="polite">{vm.state.status}</p>
                {vm.state.pinnedTiles.length === 0 && <p>No pinned words. To pin a word, select it in Edit mode and choose Pin word.</p>}
                <div className="action-list">
                    {vm.state.pinnedTiles.map(tile => <button key={tile.id} type="button" ref={node => vm.actions.registerPinButton(tile.id, node)} onClick={() => vm.actions.togglePin(tile)} aria-label={`Unpin ${tile.label}`}>
                        Unpin word: {tile.label}
                    </button>)}
                    <button ref={node => vm.actions.registerCloseButton(node)} type="button" onClick={() => vm.actions.closeManage()}>Close</button>
                </div>
            </Modal>}
        </section>
    );
}
