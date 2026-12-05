"use client";

import Modal from "./Modal";

export default function BoardHelp({ onClose }: { onClose: () => void }) {
    return (
        <Modal
            label="How it works / Paano gamitin"
            onClose={onClose}
            className="editor-modal"
            style={{
                width: "min(600px, calc(100vw - 24px))",
                borderRadius: "24px",
                borderColor: "#DCEEFF",
                color: "#465365",
            }}
        >
            <div className="modal-heading rounded-2xl border border-[#DCEEFF] bg-[#F2F8FF] p-4">
                <h2>How it works / Paano gamitin</h2>
                <button type="button" onClick={onClose} aria-label="Close help">
                    ✕
                </button>
            </div>
            <ol lang="fil" className="list-decimal space-y-3 pl-6 text-sm text-slate-700">
                <li>
                    Pindutin ang salita upang idagdag ito sa sasabihin. Pindutin ang folder
                    upang buksan ito, at pindutin ang Home upang bumalik.
                </li>
                <li>
                    Upang baguhin ang laki ng grid o pumili sa Saved grid at Grouped by color
                    para sa Home, buksan ang Board Layout sa ibaba ng screen.
                </li>
                <li>
                    Maaaring pindutin nang matagal ng guardian ang isang tile (o gamitin ang
                    Edit button) upang pumasok sa edit mode. Piliin ang salita at ang Pin
                    word o Unpin word upang idagdag o alisin ito sa pinned bar.
                </li>
                <li>
                    Upang i-on o i-off ang ibang feature gaya ng Pinned core vocabulary bar o
                    Category wheel, pumunta sa Settings → Toggle features.
                </li>
            </ol>
            <div className="mt-5 flex justify-end">
                <button type="button" className="primary" onClick={onClose}>
                    Isara / Close
                </button>
            </div>
        </Modal>
    );
}
