import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import type { ScribbleOcrEngine } from "@/models/scribble";

export default function ScribbleRecognitionSettings({
    engine,
    onEngineChange,
}: {
    engine: ScribbleOcrEngine;
    onEngineChange: (engine: ScribbleOcrEngine) => void;
}) {
    const { text } = useInterfaceLanguageViewModel();
    return (
        <select
            aria-label={text("Recognition provider", "Tagapagkilala ng sulat")}
            aria-describedby="scribble-recognition-disclosure"
            value={engine}
            onChange={event => onEngineChange(event.target.value as ScribbleOcrEngine)}
            className="min-h-11 max-w-full rounded-lg border border-sky-200 bg-white px-3 text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
            <option value="puter">{text("Puter.js cloud OCR", "Puter.js cloud OCR")}</option>
            <option value="tesseract">{text("Tesseract.js on-device OCR", "Tesseract.js OCR sa device")}</option>
            <option value="local">{text("Board vocabulary match", "Itugma sa mga salita sa board")}</option>
        </select>
    );
}
