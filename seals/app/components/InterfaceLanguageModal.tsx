"use client";

import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import InterfaceLanguageControl from "./InterfaceLanguageControl";
import Modal from "./Modal";

export default function InterfaceLanguageModal({ onClose }: { onClose: () => void }) {
    const { text } = useInterfaceLanguageViewModel();

    return (
        <Modal
            label={text("Language", "Wika")}
            onClose={onClose}
            className="editor-modal small-modal"
            style={{ borderRadius: "24px", borderColor: "#DCEEFF", color: "#465365" }}
        >
            <div className="modal-heading rounded-2xl border border-[#DCEEFF] bg-[#F2F8FF] p-4">
                <h2>{text("Language", "Wika")}</h2>
                <button type="button" onClick={onClose} aria-label={text("Close language settings", "Isara ang mga setting ng wika")}>
                    ✕
                </button>
            </div>
            <InterfaceLanguageControl />
            <div className="mt-5 flex justify-end">
                <button type="button" className="primary" onClick={onClose}>
                    {text("Close", "Isara")}
                </button>
            </div>
        </Modal>
    );
}
