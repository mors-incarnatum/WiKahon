"use client";

import type { ColorKey, Tile } from "@/lib/board";
import { palette } from "@/app/theme";
import { useMediaUrl } from "@/viewmodels/useMediaUrl";
import { usePinnedVocabularyViewModel } from "@/viewmodels/usePinnedVocabularyViewModel";
import Modal from "./Modal";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";

function PinnedTile({ tile, color, onActivate }: { tile: Tile; color: ColorKey; onActivate: () => void }) {
    const { src, missingMedia } = useMediaUrl(tile.iconName, tile.mediaId);
    const { text } = useInterfaceLanguageViewModel();
    return (
        <button type="button" className="pinned-tile"
            style={{ backgroundColor: palette[color].surface, borderColor: palette[color].border, color: palette[color].text }}
            onClick={onActivate} aria-label={`${tile.label}${missingMedia ? text(", photo unavailable", ", hindi makita ang larawan") : ""}`}>
            {tile.iconName === "speech" && !tile.mediaId && <span aria-hidden="true">💬</span>}
            {src && (
                // Local board photos can use device-only blob URLs.
                <img src={src} alt="" draggable={false} width={32} height={32} />
            )}
            {tile.label}
        </button>
    );
}

export default function PinnedVocabulary({ isComposing }: { isComposing: boolean }) {
    const vm = usePinnedVocabularyViewModel(isComposing);
    const { text } = useInterfaceLanguageViewModel();
    if (!vm.state.enabled || (!vm.state.canManage && vm.state.pinnedTiles.length === 0)) return null;
    return (
        <section aria-label={text("Pinned words", "Mga naka-pin na salita")}>
            <nav className="pinned-vocabulary" aria-label={text("Pinned core vocabulary", "Mga naka-pin na pangunahing salita")}>
                {vm.state.canManage && (
                    <button type="button" className="min-h-11 shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2"
                        onClick={vm.actions.toggleManage} aria-haspopup="dialog">{text("Manage pinned words", "Pamahalaan ang mga naka-pin na salita")}</button>
                )}
                {vm.state.pinnedTiles.length > 0 && <span className="text-xs font-semibold text-slate-600 mr-1">{text("Pinned:", "Naka-pin:")}</span>}
                {vm.state.pinnedTiles.map(tile => <PinnedTile key={tile.id} tile={tile} color={vm.actions.color(tile)} onActivate={() => vm.actions.activate(tile)} />)}
            </nav>
            {vm.state.open && <Modal label={text("Manage pinned words", "Pamahalaan ang mga naka-pin na salita")} onClose={() => vm.actions.closeManage()} className="editor-modal small-modal">
                <h2>{text("Manage pinned words", "Pamahalaan ang mga naka-pin na salita")}</h2>
                <p className="sr-only" role="status" aria-live="polite">{vm.state.status}</p>
                {vm.state.pinnedTiles.length === 0 && <p>{text("No pinned words. To pin a word, select it in Edit mode and choose Pin word.", "Walang naka-pin na salita. Pumili ng salita sa Edit mode at piliin ang I-pin ang salita.")}</p>}
                <div className="action-list">
                    {vm.state.pinnedTiles.map(tile => <button key={tile.id} type="button" ref={node => vm.actions.registerPinButton(tile.id, node)} onClick={() => vm.actions.togglePin(tile)} aria-label={text(`Unpin ${tile.label}`, `Alisin sa naka-pin ang ${tile.label}`)}>
                        {text("Unpin word", "Alisin sa naka-pin")}: {tile.label}
                    </button>)}
                    <button ref={node => vm.actions.registerCloseButton(node)} type="button" onClick={() => vm.actions.closeManage()}>{text("Close", "Isara")}</button>
                </div>
            </Modal>}
        </section>
    );
}
