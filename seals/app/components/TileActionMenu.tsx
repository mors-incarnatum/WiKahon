"use client";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import Modal from "./Modal";

export default function TileActionMenu({
    label,
    hidden,
    canPin,
    pinned,
    onClose,
    onEdit,
    onReplace,
    onMove,
    onHide,
    onTogglePin,
    onRemove,
}: {
    label: string;
    hidden: boolean;
    canPin?: boolean;
    pinned?: boolean;
    onClose: () => void;
    onEdit: () => void;
    onReplace: () => void;
    onMove?: () => void;
    onHide: () => void;
    onTogglePin?: () => void;
    onRemove: () => void;
}) {
    const { text } = useInterfaceLanguageViewModel();
    return (
        <Modal label={text(`Actions for ${label}`, `Mga aksyon para sa ${label}`)} onClose={onClose} className="editor-modal small-modal">
            <h2>{label}</h2>
            <div className="action-list">
                <button type="button" onClick={onEdit}>{text("Edit Tile", "I-edit ang Tile")}</button>
                <button type="button" onClick={onReplace}>{text("Replace", "Palitan")}</button>
                {onMove && <button type="button" onClick={onMove}>{text("Move / Swap", "Ilipat / Ipagpalit")}</button>}
                <button type="button" onClick={onHide}>{hidden ? text("Unhide", "Ipakita") : text("Hide", "Itago")}</button>
                {canPin && onTogglePin && (
                    <button type="button" onClick={onTogglePin}>{pinned ? text("Unpin word", "Alisin sa mga naka-pin") : text("Pin word", "I-pin ang salita")}</button>
                )}
                <button type="button" className="danger" onClick={onRemove}>
                    {text("Remove from board", "Alisin sa board")}
                </button>
                <button type="button" onClick={onClose}>{text("Cancel", "Kanselahin")}</button>
            </div>
        </Modal>
    );
}
