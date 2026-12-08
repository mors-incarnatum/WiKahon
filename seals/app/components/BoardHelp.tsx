"use client";

import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import Modal from "./Modal";

export default function BoardHelp({ onClose }: { onClose: () => void }) {
    const { language, text } = useInterfaceLanguageViewModel();

    return (
        <Modal
            label={text("How it works", "Paano Gamitin")}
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
                <h2>{text("How it works", "Paano Gamitin")}</h2>
                <button type="button" onClick={onClose} aria-label={text("Close help", "Isara ang gabay")}>
                    ✕
                </button>
            </div>
            <ol lang={language} className="list-decimal space-y-3 pl-6 text-sm text-slate-700">
                <li>{text(
                    "Tap a word to add it to the sentence. Tap a folder to open it, and tap Home to return.",
                    "Pindutin ang salita upang idagdag ito sa sasabihin. Pindutin ang folder upang buksan ito, at pindutin ang Tahanan upang bumalik.",
                )}</li>
                <li>{text(
                    "To change the grid size or choose the saved grid or color grouping for Home, open Board Layout at the bottom of the screen.",
                    "Upang baguhin ang laki ng grid o piliin ang naka-save na grid o pagpapangkat ayon sa kulay para sa Tahanan, buksan ang Ayos ng Board sa ibaba ng screen.",
                )}</li>
                <li>{text(
                    "A guardian can select Edit, then tap a tile to change it. With long press to edit enabled, a guardian can also hold a tile with a mouse or stylus. Select a word and choose Pin word or Unpin word to add it to or remove it from the pinned bar.",
                    "Maaaring piliin ng guardian ang Baguhin, saka pindutin ang isang tile. Kung naka-on ang matagal na pagpindot upang mag-edit, maaari ring pindutin nang matagal ng guardian ang tile gamit ang mouse o stylus. Piliin ang salita at ang I-pin ang salita o Alisin ang pin upang idagdag o alisin ito sa pinned bar.",
                )}</li>
                <li>{text(
                    "When the category wheel is enabled, touch and hold a tile or board space to open it. You can also right-click or press Shift+F10.",
                    "Kapag naka-on ang category wheel, pindutin nang matagal ang isang tile o bahagi ng board upang buksan ito. Maaari ring mag-right-click o pindutin ang Shift+F10.",
                )}</li>
                <li>{text(
                    "To turn the pinned vocabulary bar or category wheel on or off, go to Settings and select Toggle features.",
                    "Upang i-on o i-off ang mga feature gaya ng pinned vocabulary bar o category wheel, pumunta sa Mga Setting at piliin ang Mga Feature.",
                )}</li>
            </ol>
            <div className="mt-5 flex justify-end">
                <button type="button" className="primary" onClick={onClose}>
                    {text("Close", "Isara")}
                </button>
            </div>
        </Modal>
    );
}
