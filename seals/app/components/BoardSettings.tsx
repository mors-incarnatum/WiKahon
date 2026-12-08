"use client";
import { useRef, useState } from "react";
import { CheckCircle2, CircleAlert, CircleHelp, Image as ImageIcon, RefreshCw, Volume2, Wifi, WifiOff } from "lucide-react";
import { COLOR_SYSTEMS, GRID_PRESETS, type ColorSystemId } from "@/lib/board";
import { useBoardSettingsViewModel } from "@/viewmodels/useBoardSettingsViewModel";
import type { BoardData } from "@/models/boardData";
import { isVibrationSupported } from "@/lib/haptics";
import Modal from "./Modal";
import BoardCloudPublishing from "./BoardCloudPublishing";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { getCatalogDisplayName } from "@/lib/catalogDisplayNames";

const filipinoMessages: Record<string, string> = {
    "Disconnect this device from the internet, then preview offline speech.": "Idiskonekta sa internet ang device na ito, saka subukan ang boses na offline.",
    "Speech preview completed while this device was offline. Confirm you heard it.": "Natapos ang pagsubok sa boses habang offline ang device. Tiyaking narinig mo ito.",
    "The connection changed during the preview. Disconnect and try again.": "Nagbago ang koneksyon habang sinusubukan ang boses. Idiskonekta ang device at subukan muli.",
    "Speech preview was cancelled. Try again while offline.": "Nakansela ang pagsubok sa boses. Subukan muli habang offline.",
    "Offline speech could not be played. Check your device voice settings and try again.": "Hindi napakinggan ang boses nang offline. Suriin ang mga setting ng boses sa device at subukan muli.",
    "Recovered legacy board and photos into your account.": "Nabawi ang lumang board at mga larawan sa iyong account.",
    "Could not recover legacy board.": "Hindi nabawi ang lumang board.",
    "Could not save imported profile.": "Hindi na-save ang inangkat na profile.",
    "Backup export failed.": "Hindi na-export ang backup.",
    "Publish failed.": "Hindi na-publish ang board.",
    "Download failed.": "Hindi na-download ang board.",
    "Could not save downloaded profile.": "Hindi na-save ang na-download na profile.",
    "Could not delete cloud profile.": "Hindi nabura ang cloud profile.",
    "Could not load child accounts.": "Hindi na-load ang mga account ng bata.",
    "Could not create child account.": "Hindi nagawa ang account ng bata.",
    "Could not update child account.": "Hindi nabago ang account ng bata.",
    "Could not reset child password.": "Hindi na-reset ang password ng bata.",
    "Could not unassign board.": "Hindi naalis ang nakatalagang board.",
    "Could not delete child account.": "Hindi nabura ang account ng bata.",
    "Updated child account password.": "Nabago ang password ng account ng bata.",
    "Unassigned board from child account. The account remains active.": "Inalis ang nakatalagang board sa account ng bata. Aktibo pa rin ang account.",
    "Deleted child account.": "Nabura ang account ng bata.",
    "Copied username & sign-in info.": "Nakopya ang username at impormasyon sa pag-sign in.",
    "Name must be at least 2 characters long.": "Ang pangalan ay dapat may hindi bababa sa 2 character.",
    "Name must be at most 60 characters.": "Ang pangalan ay dapat may hindi hihigit sa 60 character.",
    "Select a valid cloud board profile or leave unassigned.": "Pumili ng wastong cloud board profile o hayaang walang nakatalaga.",
    "Invalid child account identifier.": "Hindi wasto ang identifier ng account ng bata.",
    "Passwords do not match.": "Hindi magkapareho ang mga password.",
    "Password must be at least 6 characters.": "Ang password ay dapat may hindi bababa sa 6 na character.",
    "Password must be at most 128 characters.": "Ang password ay dapat may hindi hihigit sa 128 character.",
    "Username must be at least 3 characters.": "Ang username ay dapat may hindi bababa sa 3 character.",
    "Username must be at most 32 characters.": "Ang username ay dapat may hindi hihigit sa 32 character.",
    "Username may only contain letters, numbers, dots, underscores, or hyphens.": "Mga letra, numero, tuldok, underscore, o gitling lamang ang maaaring gamitin sa username.",
    "Please enter a valid email address.": "Maglagay ng wastong email address.",
};

function translateSettingsMessage(message: string, language: "en" | "fil") {
    if (language === "en") return message;
    if (filipinoMessages[message]) return filipinoMessages[message];
    const replacements: [RegExp, string][] = [
        [/^Exported backup \((\d+) media files\)\.$/, "Na-export ang backup ($1 media file)."],
        [/^Imported "(.*)" as a new local profile\.$/, "Na-import ang \"$1\" bilang bagong lokal na profile."],
        [/^Published to cloud \(revision (\d+)\)\.$/, "Na-publish sa cloud (bersyon $1)."],
        [/^Downloaded "(.*)" as a separate local profile\. Your current local draft was kept intact\.$/, "Na-download ang \"$1\" bilang hiwalay na lokal na profile. Napanatili ang iyong kasalukuyang draft."],
        [/^Deleted "(.*)" from the cloud\.$/, "Nabura ang \"$1\" mula sa cloud."],
        [/^Created child account for (.*) \(username: "(.*)"\) linked to "(.*)"\. They can sign in on the login screen with their username and password\.$/, "Nagawa ang account ni $1 (username: \"$2\") at naitalaga ang board na \"$3\". Maaari siyang mag-sign in gamit ang username at password."],
        [/^Created child account for (.*) \(username: "(.*)"\) with no board assigned yet\. You can assign a cloud board anytime below\.$/, "Nagawa ang account ni $1 (username: \"$2\") na wala pang nakatalagang board. Maaari kang magtalaga ng cloud board sa ibaba."],
        [/^Updated (.*) \(@(.*)\) — assigned to "(.*)"\.$/, "Nabago ang account ni $1 (@$2) at naitalaga ang board na \"$3\"."],
        [/^Updated (.*) \(@(.*)\) — no board assigned\.$/, "Nabago ang account ni $1 (@$2) na walang nakatalagang board."],
        [/^Updated password for (.*) \(@(.*)\)\.$/, "Nabago ang password ni $1 (@$2)."],
        [/^Deleted child account for (.*) \(@(.*)\)\.$/, "Nabura ang account ni $1 (@$2)."],
    ];
    for (const [pattern, translated] of replacements) {
        if (pattern.test(message)) return message.replace(pattern, translated);
    }
    return message;
}

function getDimension(value: number | undefined) {
    return value === undefined || !Number.isFinite(value) ? 50 : Math.max(1, Math.min(100, Math.round(value)));
}

function Segmented<T extends string>({ label, value, options, onChange }: {
    label: string;
    value: T;
    options: { label: string; value: T }[];
    onChange: (value: T) => void;
}) {
    return (
        <div className="space-y-2" role="group" aria-label={label}>
            <span className="text-xs font-bold uppercase tracking-wide">{label}</span>
            <div className="flex flex-wrap gap-2">
                {options.map(option => (
                    <button key={option.value} type="button" aria-pressed={value === option.value}
                        onClick={() => onChange(option.value)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold ${value === option.value ? "border-[#B6D8FA] bg-[#DCEEFF]" : "border-[#DCEEFF] bg-[#F2F8FF]"}`}>
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

function FieldErrors({ errors }: { errors?: string[] }) {
    const { language } = useInterfaceLanguageViewModel();
    if (!errors || errors.length === 0) return null;
    return (
        <ul role="alert" className="mt-1 space-y-0.5 text-xs text-rose-700">
            {errors.map(err => (
                <li key={err}>{translateSettingsMessage(err, language)}</li>
            ))}
        </ul>
    );
}

export default function BoardSettings({
    boardId,
    onClose,
    initialTab = "colorSystem"
}: {
    boardId: string;
    onClose: () => void;
    initialTab?: "layout" | "colorSystem" | "speech" | "profiles";
}) {
    const { state: s, actions: a } = useBoardSettingsViewModel(boardId, initialTab);
    const { language, text } = useInterfaceLanguageViewModel();
    const importInputRef = useRef<HTMLInputElement | null>(null);
    const childNameRef = useRef<HTMLInputElement | null>(null);
    const addChildButtonRef = useRef<HTMLButtonElement | null>(null);
    const unassignTriggerRef = useRef<HTMLButtonElement | null>(null);
    const unassignCancelRef = useRef<HTMLButtonElement | null>(null);
    const childStatusRef = useRef<HTMLParagraphElement | null>(null);
    const [profileSection, setProfileSection] = useState<"boards" | "offline" | "backup" | "cloud" | "children">("boards");
    const [showChildForm, setShowChildForm] = useState(false);
    const [unassignChildId, setUnassignChildId] = useState<string | null>(null);

    const speechLabels = {
        unchecked: text("Not checked", "Hindi pa nasusuri"),
        disconnect: text("Go offline", "Mag-offline"),
        confirm: text("Preview complete", "Tapos na ang pagsubok"),
        connectionChanged: text("Connection changed", "Nagbago ang koneksyon"),
        cancelled: text("Cancelled", "Nakansela"),
        unavailable: text("Could not play", "Hindi napakinggan"),
    };
    const speechGuidance = {
        unchecked: text("Disconnect this device, then preview speech.", "Idiskonekta ang device, saka subukan ang boses."),
        disconnect: text("Disconnect this device, then preview speech.", "Idiskonekta ang device, saka subukan ang boses."),
        confirm: text("Confirm you heard the voice.", "Tiyaking narinig mo ang boses."),
        connectionChanged: text("Disconnect this device and preview speech again.", "Idiskonekta ang device at subukan muli ang boses."),
        cancelled: text("Preview speech again while offline.", "Subukan muli ang boses habang offline."),
        unavailable: text("Check the device voice settings, then try again.", "Suriin ang mga setting ng boses ng device, saka subukan muli."),
    };
    let ConnectionIcon = Wifi;
    let connectionLabel = text("Checking connection", "Sinusuri ang koneksyon");
    if (s.isOnline === true) connectionLabel = text("Online", "Online");
    if (s.isOnline === false) {
        ConnectionIcon = WifiOff;
        connectionLabel = text("Offline", "Offline");
    }

    let AppStatusIcon = CircleHelp;
    let StorageStatusIcon = CircleHelp;
    let appStatus = text("Checking…", "Sinusuri…");
    let storageStatus = appStatus;
    let appIconClass = "mt-0.5 shrink-0";
    let storageIconClass = appIconClass;
    let mediaStatus = appStatus;
    if (s.offlineReadinessChecked) {
        if (s.offlineReadiness.appShellCached) {
            AppStatusIcon = CheckCircle2;
            appIconClass += " text-green-700";
            appStatus = text("Saved for offline", "Naka-save para sa offline");
        } else {
            AppStatusIcon = CircleAlert;
            appIconClass += " text-amber-700";
            appStatus = text("Not ready", "Hindi pa handa");
        }
        if (s.offlineReadiness.localStorageOk) {
            StorageStatusIcon = CheckCircle2;
            storageIconClass += " text-green-700";
            storageStatus = text("Available", "Available");
        } else {
            StorageStatusIcon = CircleAlert;
            storageIconClass += " text-amber-700";
            storageStatus = text("Needs attention", "Kailangang suriin");
        }
        let mediaUnit = text("files", "file");
        if (s.offlineReadiness.mediaCount === 1) mediaUnit = text("file", "file");
        mediaStatus = `${s.offlineReadiness.mediaCount} ${mediaUnit}`;
    }
    let speechStatusLabel = speechLabels[s.offlineSpeechStatus];
    let speechButtonLabel = text("Preview speech", "Subukan ang boses");
    let speechHint = speechGuidance[s.offlineSpeechStatus];
    if (s.isOnline === false && (s.offlineSpeechStatus === "unchecked" || s.offlineSpeechStatus === "disconnect")) {
        speechStatusLabel = speechLabels.unchecked;
        speechHint = "";
    }
    if (s.offlineSpeechChecking) {
        speechStatusLabel = text("Checking…", "Sinusuri…");
        speechButtonLabel = text("Checking speech…", "Sinusuri ang boses…");
        speechHint = "";
    }

    const widthUnits = getDimension(s.appearance.tileWidth);
    const heightUnits = getDimension(s.appearance.tileHeight);

    const [resetProfileId, setResetProfileId] = useState<string | null>(null);
    const [resetStatus, setResetStatus] = useState<{ profileId: string; message: string } | null>(null);
    const confirmReset = resetProfileId === s.activeProfileId;
    const [widthDraft, setWidthDraft] = useState<string | null>(null);
    const [heightDraft, setHeightDraft] = useState<string | null>(null);

    const widthInput = widthDraft ?? String(widthUnits);
    const heightInput = heightDraft ?? String(heightUnits);

    const updateDimension = (
        dimension: "tileWidth" | "tileHeight",
        value: string,
    ) => {
        if (!/^\d{0,3}$/.test(value)) return;

        if (dimension === "tileWidth") setWidthDraft(value);
        else setHeightDraft(value);

        if (value === "") return;

        const number = Number(value);
        if (number < 1) return;

        a.setAppearance({
            ...s.appearance,
            [dimension]: Math.min(100, number),
        });
    };

    const finishDimensionInput = (dimension: "tileWidth" | "tileHeight") => {
        const value = dimension === "tileWidth" ? widthDraft : heightDraft;
        if (value === null) return;

        const currentValue = dimension === "tileWidth" ? widthUnits : heightUnits;
        const number = Math.max(
            1,
            Math.min(100, value === "" ? currentValue : Number(value)),
        );

        a.setAppearance({
            ...s.appearance,
            [dimension]: number,
        });

        if (dimension === "tileWidth") setWidthDraft(null);
        else setHeightDraft(null);
    };

    const changeDimension = (
        dimension: "tileWidth" | "tileHeight",
        value: number,
    ) => {
        if (dimension === "tileWidth") setWidthDraft(null);
        else setHeightDraft(null);

        a.setAppearance({
            ...s.appearance,
            [dimension]: value,
        });
    };

    let cloudStatusMessage: string | undefined;
    if (s.cloudStatus) cloudStatusMessage = translateSettingsMessage(s.cloudStatus.message, language);

    return (
        <Modal
            label={initialTab === "layout" ? text("Board Layout", "Ayos ng Board") : text("Board Settings", "Mga Setting ng Board")}
            onClose={onClose}
            className="editor-modal"
            style={{
                width: "min(672px, calc(100vw - 24px))",
                borderRadius: "24px",
                borderColor: "#DCEEFF",
                color: "#465365",
                display: "flex",
                flexDirection: "column",
                maxHeight: "85vh",
            }}
        >
            <div className="modal-heading sticky top-0 z-10 rounded-2xl border border-[#DCEEFF] bg-[#F2F8FF] p-4">
                <h2>
                    {initialTab === "layout"
                        ? text("Board Layout", "Ayos ng Board")
                        : text("Board Settings", "Mga Setting ng Board")}
                </h2>
                <button type="button" onClick={onClose} aria-label={text("Close settings", "Isara ang mga setting")}>
                    ✕
                </button>
            </div>

            <div style={{ flex: 1, minHeight: 0, overflowY: "auto", paddingRight: 4 }}>
            {initialTab === "layout" && (
                <>
                    <div className="tab-row" role="group" aria-label={text("Board layout section", "Seksyon ng ayos ng board")}>
                        <button type="button" aria-pressed={s.tab === "layout"} onClick={() => a.setTab("layout")}>{text("Grid", "Grid")}</button>
                        <button type="button" aria-pressed={s.tab === "appearance"} onClick={() => a.setTab("appearance")}>{text("Appearance", "Hitsura")}</button>
                    </div>
                    <fieldset hidden={s.tab !== "layout"}>
                        <legend>{text("Board size", "Laki ng board")}</legend>

                        <div className="settings-section">
                            <label>
                                {text("Apply to", "Ilapat sa")}
                                <select value={s.scope} onChange={e => a.setScope(e.target.value)}>
                                    <option value="global">{text("All boards using global layout", "Lahat ng board na gumagamit ng pangkalahatang ayos")}</option>
                                    <option value="board">{text("Specific board", "Isang board")}</option>
                                </select>
                            </label>

                            {s.scope === "board" && (
                                <div className="settings-section">
                                    <label>
                                        {text("Board", "Board")}
                                        <select
                                            value={s.selected}
                                            onChange={e => a.selectBoard(e.target.value)}
                                        >
                                            {Object.values(s.boards).map(b => (
                                                <option key={b.id} value={b.id}>
                                                    {getCatalogDisplayName(b, language)}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={s.useGlobal}
                                            onChange={e => a.setUseGlobal(e.target.checked)}
                                        />
                                        {text("Use global layout for this board", "Gamitin ang pangkalahatang ayos para sa board na ito")}
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className="settings-section">
                            <label>{text("Layout mode", "Paraan ng pag-aayos")}</label>

                            <div className="filter-pills">
                                <button
                                    type="button"
                                    aria-pressed={s.draftMode === "manual"}
                                    disabled={s.scope === "board" && s.useGlobal}
                                    onClick={() => a.setDraftMode("manual")}
                                >
                                    {text("Manual grid", "Manwal na grid")}
                                </button>

                                <button
                                    type="button"
                                    aria-pressed={s.draftMode === "automatic"}
                                    disabled={s.scope === "board" && s.useGlobal}
                                    onClick={() => a.setDraftMode("automatic")}
                                >
                                    {text("Automatic fit", "Awtomatikong pagsasaayos")}
                                </button>
                            </div>
                        </div>

                        {s.draftMode === "manual" && (
                            <>
                                <div className="settings-section">
                                    <label>{text("Grid presets", "Mga nakahandang grid")}</label>

                                    <div className="filter-pills">
                                        {GRID_PRESETS.map(g => (
                                            <button
                                                type="button"
                                                key={`${g.rows}:${g.cols}`}
                                                aria-pressed={
                                                    g.rows === s.draft.rows &&
                                                    g.cols === s.draft.cols
                                                }
                                                disabled={s.scope === "board" && s.useGlobal}
                                                title={
                                                    g.rows <= 3
                                                        ? "Emergent"
                                                        : g.rows >= 8
                                                          ? "Independent"
                                                          : "Context-dependent / transitional"
                                                }
                                                onClick={() => a.setDraft(g)}
                                            >
                                                {g.rows}×{g.cols}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="settings-section">
                                    <div className="field-row">
                                        <label>
                                            {text("Rows", "Mga hanay")}
                                            <input
                                                type="number"
                                                min="1"
                                                max="16"
                                                disabled={s.scope === "board" && s.useGlobal}
                                                value={s.draft.rows}
                                                onChange={e =>
                                                    a.setDraft({
                                                        ...s.draft,
                                                        rows: Number(e.target.value),
                                                    })
                                                }
                                            />
                                        </label>

                                        <label>
                                            {text("Columns", "Mga kolum")}
                                            <input
                                                type="number"
                                                min="1"
                                                max="16"
                                                disabled={s.scope === "board" && s.useGlobal}
                                                value={s.draft.cols}
                                                onChange={e =>
                                                    a.setDraft({
                                                        ...s.draft,
                                                        cols: Number(e.target.value),
                                                    })
                                                }
                                            />
                                        </label>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={s.scope === "board" && s.useGlobal}
                                        onClick={a.swapRowsCols}
                                    >
                                        {text("⇄ Swap orientation", "⇄ Baligtarin ang ayos")}
                                    </button>
                                </div>

                                <div className="settings-section">
                                    <div
                                        className="grid-preview"
                                        aria-label={`${s.draft.rows} by ${s.draft.cols} layout preview`}
                                        style={{
                                            gridTemplateColumns: `repeat(${s.draft.cols}, 1fr)`,
                                        }}
                                    >
                                        {s.preview.map((_, i) => (
                                            <span key={i} />
                                        ))}
                                    </div>

                                    <p>{text("Capacity:", "Kapasidad:")} {s.draft.rows * s.draft.cols} slots per page.</p>
                                    <p>{s.overflow} tiles fall outside the new layout.</p>
                                    {s.overflow > 0 && <button type="button" onClick={a.reflow} disabled={s.scope === "board" && s.useGlobal}>{text("Reflow now", "Ayusin ngayon")}</button>}
                                </div>
                            </>
                        )}

                        {s.draftMode === "automatic" && (
                            <div className="settings-section rounded-2xl border border-[#DCEEFF] bg-[#F2F8FF] p-4">
                                <p>
                                    {text("The board automatically adjusts its rows and columns according to the available space, tile dimensions, and grid gap.", "Awtomatikong inaayos ng board ang mga hanay at kolum ayon sa magagamit na espasyo, laki ng tile, at agwat ng grid.")}
                                </p>
                            </div>
                        )}
                    </fieldset>

                    <fieldset hidden={s.tab !== "layout"}>
                        <legend>{text("Home board view", "Hitsura ng Tahanan")}</legend>
                        <div className="settings-section">
                            <div className="filter-pills" role="group" aria-label={text("Home board view", "Hitsura ng Tahanan")}>
                                <button
                                    type="button"
                                    aria-pressed={s.homeLayout === "saved"}
                                    onClick={() => a.setHomeLayout("saved")}
                                >
                                    {text("Saved grid", "Naka-save na grid")}
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={s.homeLayout === "color"}
                                    onClick={() => a.setHomeLayout("color")}
                                >
                                    {text("Grouped by color", "Pinangkat ayon sa kulay")}
                                </button>
                            </div>
                            {s.neutralGrouping && s.homeLayout === "color" ? (
                                <p role="status">{text("Neutral color mode always uses the saved grid.", "Palaging ginagamit ang naka-save na grid sa neutral na kulay.")}</p>
                            ) : (
                                <p>
                                    {text("Saved grid keeps learned tile positions fixed. Grouped by color arranges visible Home tiles by color.", "Pinananatili ng naka-save na grid ang posisyon ng mga tile. Inaayos ng pagpapangkat ayon sa kulay ang mga tile sa Tahanan ayon sa kulay.")}
                                </p>
                            )}
                        </div>
                    </fieldset>

                    <fieldset hidden={s.tab !== "appearance"}>
                        <legend>{text("Tile appearance", "Hitsura ng tile")}</legend>

                        <div className="settings-section">
                            <div className="tile-dimension-control">
                                <label htmlFor="tile-width-input">{text("Tile width", "Lapad ng tile")}</label>

                                <div className="tile-dimension-buttons">
                                    <button
                                        type="button"
                                        aria-label={text("Decrease tile width", "Bawasan ang lapad ng tile")}
                                        disabled={widthUnits <= 1}
                                        onClick={() => changeDimension("tileWidth", widthUnits - 1)}
                                    >
                                        −
                                    </button>

                                    <input
                                        id="tile-width-input"
                                        className="tile-size-input"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        maxLength={3}
                                        value={widthInput}
                                        onChange={e => updateDimension("tileWidth", e.target.value)}
                                        onBlur={() => finishDimensionInput("tileWidth")}
                                        aria-label={text("Tile width percentage", "Porsiyento ng lapad ng tile")}
                                    />

                                    <span>%</span>

                                    <button
                                        type="button"
                                        aria-label={text("Increase tile width", "Dagdagan ang lapad ng tile")}
                                        disabled={widthUnits >= 100}
                                        onClick={() => changeDimension("tileWidth", widthUnits + 1)}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="tile-dimension-control">
                                <label htmlFor="tile-height-input">{text("Tile height", "Taas ng tile")}</label>

                                <div className="tile-dimension-buttons">
                                    <button
                                        type="button"
                                        aria-label={text("Decrease tile height", "Bawasan ang taas ng tile")}
                                        disabled={heightUnits <= 1}
                                        onClick={() => changeDimension("tileHeight", heightUnits - 1)}
                                    >
                                        −
                                    </button>

                                    <input
                                        id="tile-height-input"
                                        className="tile-size-input"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        maxLength={3}
                                        value={heightInput}
                                        onChange={e => updateDimension("tileHeight", e.target.value)}
                                        onBlur={() => finishDimensionInput("tileHeight")}
                                        aria-label={text("Tile height percentage", "Porsiyento ng taas ng tile")}
                                    />

                                    <span>%</span>

                                    <button
                                        type="button"
                                        aria-label={text("Increase tile height", "Dagdagan ang taas ng tile")}
                                        disabled={heightUnits >= 100}
                                        onClick={() => changeDimension("tileHeight", heightUnits + 1)}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <label>{text("Tile width:", "Lapad ng tile:")} {widthUnits}%
                                    <input type="range" min="1" max="100" value={widthUnits} onChange={e => changeDimension("tileWidth", Number(e.target.value))} />
                                </label>
                                <label>{text("Tile height:", "Taas ng tile:")} {heightUnits}%
                                    <input type="range" min="1" max="100" value={heightUnits} onChange={e => changeDimension("tileHeight", Number(e.target.value))} />
                                </label>
                                <Segmented label={text("Label position", "Posisyon ng label")} value={s.appearance.labelPosition}
                                    options={[{ label: text("Bottom", "Ibaba"), value: "bottom" }, { label: text("Top", "Itaas"), value: "top" }]}
                                    onChange={labelPosition => a.setAppearance({ labelPosition })} />
                                <Segmented label={text("Show icons", "Ipakita ang mga icon")} value={s.appearance.showIcons ? "yes" : "no"}
                                    options={[{ label: text("Show", "Ipakita"), value: "yes" }, { label: text("Hide", "Itago"), value: "no" }]}
                                    onChange={value => a.setAppearance({ showIcons: value === "yes" })} />
                                <Segmented label={text("Text size", "Laki ng teksto")} value={s.appearance.fontScale}
                                    options={[{ label: text("Small", "Maliit"), value: "sm" }, { label: text("Medium", "Katamtaman"), value: "md" }, { label: text("Large", "Malaki"), value: "lg" }]}
                                    onChange={fontScale => a.setAppearance({ fontScale })} />
                                <Segmented label={text("Icon size", "Laki ng icon")} value={s.appearance.iconScale}
                                    options={[{ label: text("Small", "Maliit"), value: "sm" }, { label: text("Medium", "Katamtaman"), value: "md" }, { label: text("Large", "Malaki"), value: "lg" }]}
                                    onChange={iconScale => a.setAppearance({ iconScale })} />
                                <Segmented label={text("Grid spacing", "Agwat ng grid")} value={s.appearance.gridGap}
                                    options={[{ label: text("Compact", "Masikip"), value: "compact" }, { label: text("Normal", "Karaniwan"), value: "normal" }, { label: text("Relaxed", "Maluwag"), value: "relaxed" }]}
                                    onChange={gridGap => a.setAppearance({ gridGap })} />
                            </div>
                        </div>
                    </fieldset>

                    <div className="settings-section">
                        {s.canRollbackReflow && <button type="button" onClick={a.rollbackReflow}>{text("Undo reflow", "Ibalik ang dating ayos")}</button>}
                        <button
                            type="button"
                            className="primary"
                            onClick={a.apply}
                        >
                            {text("Apply Changes", "Ilapat ang mga pagbabago")}
                        </button>

                        {s.saved && <p role="status">{text("Changes saved", "Na-save ang mga pagbabago")}</p>}
                    </div>
                </>
            )}

            {initialTab !== "layout" && (
                <>
                    <div className="tab-row" role="group" aria-label={text("Settings section", "Seksyon ng mga setting")}>
                        <button type="button" aria-pressed={s.tab === "colorSystem"} onClick={() => a.setTab("colorSystem")}>
                            {text("Color Key", "Gabay sa kulay")}
                        </button>
                        <button
                            type="button"

                            aria-pressed={s.tab === "speech"}
                            onClick={() => a.setTab("speech")}
                        >
                            {text("Speech", "Pagsasalita")}
                        </button>
                        <button type="button" aria-pressed={s.tab === "access"} onClick={() => a.setTab("access")}>
                            {text("Access", "Pag-access")}
                        </button>
                        <button
                            type="button"

                            aria-pressed={s.tab === "profiles"}
                            onClick={() => a.setTab("profiles")}
                        >
                            {text("Profiles & offline", "Mga profile at offline")}
                        </button>
                        <button
                            type="button"

                            aria-pressed={s.tab === "experiments"}
                            onClick={() => a.setTab("experiments")}
                        >
                            {text("Toggle features", "Mga Feature")}
                        </button>
                    </div>

                    <fieldset hidden={s.tab !== "colorSystem"}>
                        <legend>{text("Color Key", "Gabay sa kulay")}</legend>
                        <div className="settings-section">
                            <span>{text("Color coding system", "Sistema ng kulay")}</span>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                {(Object.keys(COLOR_SYSTEMS) as ColorSystemId[]).map(id => (
                                    <button key={id} type="button" aria-pressed={s.draftColorSystem === id} onClick={() => a.setDraftColorSystem(id)} className={`rounded-xl border px-3 py-2.5 text-xs font-bold ${s.draftColorSystem === id ? "border-[#B6D8FA] bg-[#DCEEFF]" : "border-[#DCEEFF] bg-[#F2F8FF]"}`}>
                                        {COLOR_SYSTEMS[id].label}
                                    </button>
                                ))}
                            </div>
                            <p>{s.draftColorSystem === "custom"
                                ? "Create and customize your own catalogs, tile colors, and word-class schemes."
                                : "Uses standard AAC color-coded catalogs. Your Custom Colors layout stays preserved."}</p>
                            {s.draftColorSystem === "custom" && <label>
                                {text("Tile color mode", "Kulay ng tile")}
                                <select value={s.draftColorMode} onChange={e => a.setDraftColorMode(e.target.value as BoardData["tileAppearance"]["colorMode"])}>
                                    <option value="catalog">{text("Catalog", "Katalogo")}</option>
                                    <option value="wordClass">{text("Word class", "Uri ng salita")}</option>
                                    <option value="neutral">{text("Neutral (no semantic color)", "Neutral (walang kahulugan ang kulay)")}</option>
                                </select>
                            </label>}
                            <button type="button" className="primary" onClick={a.applyColorSettings}>{text("Save changes", "I-save ang mga pagbabago")}</button>
                            {s.colorSaved && <p role="status">{text("Changes saved", "Na-save ang mga pagbabago")}</p>}
                        </div>
                    </fieldset>

                    <fieldset hidden={s.tab !== "speech"}>
                        <legend>{text("Speech", "Pagsasalita")}</legend>
                        <div className="settings-section">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={s.speech.speakOnTap}
                                    onChange={e => a.setSpeech({ speakOnTap: e.target.checked })}
                                />{" "}
                                Speak words on tap
                            </label>
                            <label>
                                {text("Sentence auto-clear", "Awtomatikong burahin ang pangungusap")}
                                <select
                                    value={s.speech.autoClear}
                                    onChange={e =>
                                        a.setSpeech({
                                            autoClear: e.target.value as BoardData["speechConfig"]["autoClear"],
                                        })
                                    }
                                >
                                    <option value="off">{text("Keep until cleared", "Panatilihin hanggang burahin")}</option>
                                    <option value="afterSpeak">{text("Clear after speaking", "Burahin pagkatapos bigkasin")}</option>
                                    <option value="nextTap">
                                        {text("Clear on next activation after speaking", "Burahin sa susunod na pagpindot pagkatapos bigkasin")}
                                    </option>
                                </select>
                            </label>
                            <div className="field-row">
                                <span>{text("Voice: Andrés (Mexican Spanish). Internet connection required.", "Boses: Andrés (Mexican Spanish). Kailangan ng koneksyon sa internet.")}</span>
                                <button type="button" onClick={() => void a.previewSpeech()}>
                                    {text("🔊 Preview voice", "🔊 Pakinggan ang boses")}
                                </button>
                            </div>
                            {s.speechPreviewError && <p role="alert">{s.speechPreviewError}</p>}
                            <label>
                                Volume: {Math.round((s.speech.volume ?? 1) * 100)}%
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={s.speech.volume ?? 1}
                                    onChange={e => a.setSpeech({ volume: Number(e.target.value) })}
                                />
                            </label>
                            <label>
                                Speech rate: {(s.speech.rate ?? 1).toFixed(2)}×
                                <input
                                    type="range"
                                    min="0.6"
                                    max="1.5"
                                    step="0.05"
                                    value={s.speech.rate ?? 1}
                                    onChange={e => a.setSpeech({ rate: Number(e.target.value) })}
                                />
                            </label>
                        </div>
                    </fieldset>

                    <fieldset hidden={s.tab !== "access"}>
                        <legend>{text("Access", "Pag-access")}</legend>
                        <div className="settings-section">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={s.access.longPressToEdit}
                                    onChange={e =>
                                        a.setAccess({ longPressToEdit: e.target.checked })
                                    }
                                />{" "}
                                {text("Long press a tile to edit (mouse or stylus)", "Pindutin nang matagal ang tile upang mag-edit (mouse o stylus)")}
                            </label>
                            <p>{text("On a touchscreen, select Edit, then tap a tile to change it. Touch and hold a tile or board space to open the category wheel when enabled.", "Sa touchscreen, piliin ang Baguhin, saka pindutin ang isang tile. Pindutin nang matagal ang isang tile o bahagi ng board upang buksan ang category wheel kapag naka-on ito.")}</p>
                            <label>
                                Hold duration: {s.access.holdDurationMs} ms
                                <input
                                    type="range"
                                    min="300"
                                    max="2000"
                                    step="50"
                                    value={s.access.holdDurationMs}
                                    onChange={e =>
                                        a.setAccess({ holdDurationMs: Number(e.target.value) })
                                    }
                                />
                            </label>
                            <label>
                                Movement tolerance: {s.access.moveTolerancePx} px
                                <input
                                    type="range"
                                    min="4"
                                    max="50"
                                    value={s.access.moveTolerancePx}
                                    onChange={e =>
                                        a.setAccess({ moveTolerancePx: Number(e.target.value) })
                                    }
                                />
                            </label>
                            <label>
                                Swipe threshold: {s.access.swipeThresholdPx ?? 60} px
                                <input
                                    type="range"
                                    min="30"
                                    max="160"
                                    value={s.access.swipeThresholdPx ?? 60}
                                    onChange={e =>
                                        a.setAccess({ swipeThresholdPx: Number(e.target.value) })
                                    }
                                />
                            </label>
                            <div className="rounded-2xl border border-[#F2C4B1] bg-[#FFDFD1]/50 p-4">
                                <p className="font-bold">{text("Reset board data", "I-reset ang data ng board")}</p>
                                <p>{text("Restores default catalogs, vocabulary, and grid, and removes custom layouts and pinned vocabulary for the active profile. The current sentence is cleared. Accounts, chat, and scribble data are kept.", "Ibinabalik ang mga default na katalogo, salita, at grid, at inaalis ang mga sariling ayos at naka-pin na salita ng aktibong profile. Binubura ang kasalukuyang pangungusap. Napapanatili ang mga account, chat, at scribble.")}</p>
                                {!confirmReset ? (
                                    <button type="button" onClick={() => {
                                        setResetStatus(null);
                                        setResetProfileId(s.activeProfileId);
                                    }}>
                                        {text("Reset board data", "I-reset ang data ng board")}
                                    </button>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        <button type="button" onClick={() => {
                                            const ok = a.resetBoardData();
                                            setResetStatus({
                                                profileId: s.activeProfileId,
                                                message: ok ? "Board data reset." : "Could not reset board data. Check your access and try again.",
                                            });
                                            setResetProfileId(null);
                                        }}>{text("Confirm reset", "Kumpirmahin ang pag-reset")}</button>
                                        <button type="button" onClick={() => setResetProfileId(null)}>{text("Cancel", "Kanselahin")}</button>
                                    </div>
                                )}
                                {resetStatus?.profileId === s.activeProfileId && <p role="status">{translateSettingsMessage(resetStatus.message, language)}</p>}
                            </div>
                        </div>
                    </fieldset>

                    <fieldset hidden={s.tab !== "profiles"}>
                        <legend>{text("Profiles & offline", "Mga profile at offline")}</legend>
                        <nav aria-label={text("Profile settings tasks", "Mga setting ng profile")} className="filter-pills">
                            {([['boards', text('Board profiles', 'Mga profile ng board')], ['offline', text('Offline access', 'Offline na paggamit')], ['backup', text('Backup', 'Backup')], ['cloud', text('Cloud publishing', 'Pag-publish sa cloud')], ['children', text('Child accounts', 'Mga account ng bata')]] as const).map(([id, label]) => (
                                <button key={id} type="button" aria-pressed={profileSection === id} onClick={() => setProfileSection(id)}>{label}</button>
                            ))}
                        </nav>
                        <section hidden={profileSection !== "boards"} aria-label={text("Board profiles", "Mga profile ng board")}>
                        <h3>{text("Board profiles", "Mga profile ng board")}</h3>
                        <label>
                            {text("Active profile", "Aktibong profile")}
                            <select
                                value={s.activeProfileId}
                                onChange={e => a.switchProfile(e.target.value)}
                            >
                                {s.profiles.map(p => (
                                    <option key={p.localProfileId} value={p.localProfileId}>
                                        {p.name}{p.cloudProfileId ? " (Cloud)" : ""}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="field-row">
                            <label>
                                {text("Rename active profile", "Palitan ang pangalan ng aktibong profile")}
                                <input
                                    value={s.renameDraft}
                                    onChange={e => a.setRenameDraft(e.target.value)}
                                    placeholder={text("Profile name", "Pangalan ng profile")}
                                />
                            </label>
                            <button
                                type="button"
                                disabled={!s.renameDraft.trim() || s.renameDraft.trim() === s.activeProfileName}
                                onClick={a.saveProfileRename}
                            >
                                {text("Rename", "Palitan ang pangalan")}
                            </button>
                        </div>
                        <div className="field-row">
                            <label>
                                {text("New profile name", "Pangalan ng bagong profile")}
                                <input
                                    value={s.newProfileName}
                                    onChange={e => a.setNewProfileName(e.target.value)}
                                    placeholder={text("e.g., Child 2", "hal., Bata 2")}
                                />
                            </label>
                            <button
                                type="button"
                                disabled={!s.newProfileName.trim()}
                                onClick={a.createProfile}
                            >
                                {text("Create profile", "Gumawa ng profile")}
                            </button>
                            {s.profiles.length > 1 && (
                                s.confirmDeleteProfileId !== s.activeProfileId ? (
                                    <button
                                        type="button"
                                        onClick={() => a.requestDeleteProfile(s.activeProfileId)}
                                    >
                                        {text("Delete active profile", "Burahin ang aktibong profile")}
                                    </button>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        <button type="button" onClick={a.confirmDeleteProfile}>
                                            {text("Confirm delete", "Kumpirmahin ang pagbura")}
                                        </button>
                                        <button type="button" onClick={a.cancelDeleteProfile}>
                                            {text("Cancel", "Kanselahin")}
                                        </button>
                                    </div>
                                )
                            )}
                        </div>
                        </section>
                        <section hidden={profileSection !== "offline"} aria-label={text("Offline access", "Offline na paggamit")}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3>{text("Offline access", "Offline na paggamit")}</h3>
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEEFF] bg-[#F2F8FF] px-2 py-1 text-sm font-semibold" role="status">
                                <ConnectionIcon size={18} aria-hidden="true" />
                                {connectionLabel}
                            </span>
                        </div>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.isActiveProfileOfflineDesignated}
                                onChange={e => a.toggleActiveProfileOfflineDesignated(e.target.checked)}
                            />{" "}
                            {text("Allow this board in Offline Child Mode on this device", "Payagan ang board na ito sa Offline Child Mode sa device na ito")}
                        </label>

                        {s.recoverableLegacyProfiles.length > 0 && (
                            <section>
                                <h3>{text("Recover older boards on this device", "Bawiin ang mga lumang board sa device na ito")}</h3>
                                <ul>
                                    {s.recoverableLegacyProfiles.map(lp => (
                                        <li key={lp.localProfileId}>
                                            <span>{lp.name}</span>{" "}
                                            <button
                                                type="button"
                                                disabled={s.recoveringId !== null}
                                                onClick={() => void a.recoverLegacyBoard(lp.localProfileId)}
                                            >
                                                {text("Recover board", "Bawiin ang board")}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                                {s.recoveryStatus && <p>{translateSettingsMessage(s.recoveryStatus.message, language)}</p>}
                            </section>
                        )}

                        <div className="mt-4">
                            <h3>{text("Offline readiness", "Kahandaan sa offline")}</h3>
                            <ul className="mt-2 grid grid-cols-1 gap-2 text-sm min-[440px]:grid-cols-2" aria-live="polite">
                                <li className="flex items-start gap-2 rounded-lg border border-[#DCEEFF] bg-[#F8FBFF] p-3">
                                    <AppStatusIcon className={appIconClass} size={18} aria-hidden="true" />
                                    <div><span className="font-semibold">{text("Board app", "Board app")}</span><p>{appStatus}</p></div>
                                </li>
                                <li className="flex items-start gap-2 rounded-lg border border-[#DCEEFF] bg-[#F8FBFF] p-3">
                                    <StorageStatusIcon className={storageIconClass} size={18} aria-hidden="true" />
                                    <div><span className="font-semibold">{text("Device storage", "Storage ng device")}</span><p>{storageStatus}</p></div>
                                </li>
                                <li className="flex items-start gap-2 rounded-lg border border-[#DCEEFF] bg-[#F8FBFF] p-3">
                                    <ImageIcon className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
                                    <div><span className="font-semibold">{text("Saved media", "Naka-save na media")}</span><p>{mediaStatus}</p></div>
                                </li>
                                <li className="flex items-start gap-2 rounded-lg border border-[#DCEEFF] bg-[#F8FBFF] p-3">
                                    <Volume2 className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
                                    <div><span className="font-semibold">{text("Offline speech", "Boses nang offline")}</span><p>{speechStatusLabel}</p></div>
                                </li>
                            </ul>

                            <div className="mt-3 space-y-1 text-sm" aria-live="polite">
                                {s.offlineReadinessChecked && !s.offlineReadiness.appShellCached && <p>{text("Open the board while online, then check again.", "Buksan ang board habang online, saka suriin muli.")}</p>}
                                {s.offlineReadinessChecked && !s.offlineReadiness.localStorageOk && <p>{text("Free space or allow site storage, then check again.", "Magbakante ng espasyo o payagan ang site storage, saka suriin muli.")}</p>}
                                {speechHint && <p>{speechHint}</p>}
                            </div>

                            <div className="mt-3 flex flex-wrap gap-2">
                                <button type="button" className="inline-flex min-h-11 items-center gap-2" disabled={s.offlineSpeechChecking} onClick={() => void a.checkOfflineSpeech()}>
                                    <Volume2 size={18} aria-hidden="true" />
                                    {speechButtonLabel}
                                </button>
                                <button type="button" className="inline-flex min-h-11 items-center gap-2" onClick={() => void a.refreshOfflineReadiness()}>
                                    <RefreshCw size={18} aria-hidden="true" />
                                    {text("Check again", "Suriin muli")}
                                </button>
                            </div>
                        </div>

                        </section>
                        <section hidden={profileSection !== "backup"} aria-label={text("Backup", "Backup")}>
                        <h3>{text("Export / import backup", "I-export / i-import ang backup")}</h3>
                        <div className="field-row">
                            <button type="button" onClick={() => void a.downloadBackupFile()}>
                                {text("Export profile backup (.json)", "I-export ang backup ng profile (.json)")}
                            </button>
                            <button
                                type="button"
                                onClick={() => importInputRef.current?.click()}
                            >
                                {text("Import backup as new profile", "I-import ang backup bilang bagong profile")}
                            </button>
                            <input
                                ref={importInputRef}
                                type="file"
                                accept="application/json,.json"
                                hidden
                                onChange={e => {
                                    const file = e.target.files?.[0];
                                    e.currentTarget.value = "";
                                    void a.importBackupFile(file);
                                }}
                            />
                        </div>
                        {s.backupStatus && <p role="status">{translateSettingsMessage(s.backupStatus.message, language)}</p>}

                        </section>
                        <section hidden={profileSection !== "cloud"} aria-label={text("Cloud publishing", "Pag-publish sa cloud")}>
                            <BoardCloudPublishing
                                state={s}
                                actions={a}
                                statusMessage={cloudStatusMessage}
                            />
                        </section>

                        <section hidden={profileSection !== "children"} aria-label={text("Child accounts", "Mga account ng bata")}>
                        {(!s.cloudConfigured || !s.cloudUser) && <p>{text("Sign in to a configured guardian cloud account to manage child accounts.", "Mag-sign in sa cloud account ng guardian upang pamahalaan ang mga account ng bata.")}</p>}
                        {s.cloudConfigured && s.cloudUser && (
                            <div className="settings-section">
                                <h3>{text("Child accounts", "Mga account ng bata")}</h3>
                                <p>
                                    {text("Create read-only child accounts and optionally assign one of your published cloud boards. Children sign in on the login screen using their username and password.", "Gumawa ng mga account ng bata na maaari lamang tumingin at magtalaga ng na-publish na cloud board kung nais. Maaaring mag-sign in ang bata gamit ang username at password.")}
                                </p>

                                {s.childLoading && <p role="status">{text("Loading child accounts…", "Naglo-load ang mga account ng bata…")}</p>}

                                {s.childProvisioningError && (
                                    <p role="alert" className="text-rose-700">
                                        {translateSettingsMessage(s.childProvisioningError, language)}
                                    </p>
                                )}

                                {s.provisionedChildren.length > 0 && (
                                    <>
                                        <h4>{text("Child accounts", "Mga account ng bata")}</h4>
                                        <ul className="mb-3 space-y-3">
                                            {s.provisionedChildren.map(child => {
                                                const isEditing = s.editingChildId === child.userId;
                                                const isResetting = s.resettingChildId === child.userId;
                                                const isConfirmingDelete = s.confirmDeleteChildId === child.userId;
                                                return (
                                                    <li key={child.userId} className="rounded-xl border border-slate-200 p-3">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span>
                                                                <strong>{child.name}</strong> (@{child.username})<br />
                                                                {text("Assigned board:", "Nakatalagang board:")} {child.profileName ?? text("No board assigned", "Walang nakatalagang board")}
                                                            </span>
                                                            <div className="flex flex-wrap gap-2">
                                                                <button
                                                                    type="button"
                                                                    disabled={s.childBusy}
                                                                    onClick={() => a.startEditChild(child)}
                                                                >
                                                                    {text("Edit", "I-edit")}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    disabled={s.childBusy}
                                                                    onClick={() => a.startResetChildPassword(child.userId)}
                                                                >
                                                                    {text("Reset password", "I-reset ang password")}
                                                                </button>
                                                                {child.profileId && unassignChildId !== child.userId && (
                                                                    <button type="button" data-unassign-child={child.userId} disabled={s.childBusy} onClick={e => {
                                                                        unassignTriggerRef.current = e.currentTarget;
                                                                        setUnassignChildId(child.userId);
                                                                        requestAnimationFrame(() => unassignCancelRef.current?.focus());
                                                                    }}>{text("Unassign board", "Alisin ang nakatalagang board")}</button>
                                                                )}
                                                                {!isConfirmingDelete ? (
                                                                    <button
                                                                        type="button"
                                                                        disabled={s.childBusy}
                                                                        onClick={() => a.requestDeleteChild(child.userId)}
                                                                    >
                                                                        {text("Delete account", "Burahin ang account")}
                                                                    </button>
                                                                ) : (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            disabled={s.childBusy}
                                                                            onClick={() => void a.confirmDeleteChild()}
                                                                        >
                                                                            {text("Confirm delete", "Kumpirmahin ang pagbura")}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            disabled={s.childBusy}
                                                                            onClick={a.cancelDeleteChild}
                                                                        >
                                                                            {text("Cancel", "Kanselahin")}
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {child.profileId && unassignChildId === child.userId && (
                                                            <div className="mt-3" role="group" aria-label={text("Confirm board unassignment", "Kumpirmahin ang pag-alis ng nakatalagang board")}>
                                                                <p>{text(`Unassign ${child.profileName ?? "this board"} from ${child.name}? This child account will no longer have access to that board.`, `Alisin ang ${child.profileName ?? "board na ito"} sa account ni ${child.name}? Hindi na maa-access ng bata ang board na ito.`)}</p>
                                                                <button type="button" disabled={s.childBusy} onClick={() => {
                                                                    void a.removeChildProfileAccess(child.profileId!, child.userId).then(ok => {
                                                                        if (ok) setUnassignChildId(null);
                                                                        requestAnimationFrame(() => childStatusRef.current?.focus());
                                                                    });
                                                                }}>{text("Confirm unassign", "Kumpirmahin ang pag-alis")}</button>{" "}
                                                                <button ref={unassignCancelRef} type="button" disabled={s.childBusy} onClick={() => {
                                                                    const childId = child.userId;
                                                                    setUnassignChildId(null);
                                                                    requestAnimationFrame(() => {
                                                                        const trigger = document.querySelector<HTMLButtonElement>(`[data-unassign-child="${CSS.escape(childId)}"]`);
                                                                        (trigger ?? unassignTriggerRef.current)?.focus();
                                                                    });
                                                                }}>{text("Cancel", "Kanselahin")}</button>
                                                            </div>
                                                        )}
                                                        {isEditing && (
                                                            <form
                                                                noValidate
                                                                className="mt-3 space-y-2"
                                                                onSubmit={e => {
                                                                    e.preventDefault();
                                                                    void a.saveChildEdit();
                                                                }}
                                                            >
                                                                <label>
                                                                    {text("Display name", "Pangalan na ipapakita")}
                                                                    <input
                                                                        type="text"
                                                                        value={s.editChildName}
                                                                        aria-invalid={Boolean(s.editChildFieldErrors.name?.length)}
                                                                        onChange={e => a.setEditChildName(e.target.value)}
                                                                    />
                                                                    <FieldErrors errors={s.editChildFieldErrors.name} />
                                                                </label>
                                                                <label>
                                                                    {text("Assigned cloud board (optional)", "Nakatalagang cloud board (opsyonal)")}
                                                                    <select
                                                                        value={s.editChildProfileId}
                                                                        aria-invalid={Boolean(s.editChildFieldErrors.profileId?.length)}
                                                                        onChange={e => a.setEditChildProfileId(e.target.value)}
                                                                    >
                                                                        <option value="">{text("No board assigned", "Walang nakatalagang board")}</option>
                                                                        {s.ownedCloudProfiles.map(cp => (
                                                                            <option key={cp.id} value={cp.id}>
                                                                                {cp.name}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    <FieldErrors errors={s.editChildFieldErrors.profileId} />
                                                                </label>
                                                                <div className="field-row">
                                                                    <button type="submit" className="primary" disabled={s.childBusy}>
                                                                        {text("Save changes", "I-save ang mga pagbabago")}
                                                                    </button>
                                                                    <button type="button" disabled={s.childBusy} onClick={a.cancelEditChild}>
                                                                        {text("Cancel", "Kanselahin")}
                                                                    </button>
                                                                </div>
                                                            </form>
                                                        )}

                                                        {isResetting && (
                                                            <form
                                                                noValidate
                                                                className="mt-3 space-y-2"
                                                                onSubmit={e => {
                                                                    e.preventDefault();
                                                                    void a.submitChildPasswordReset();
                                                                }}
                                                            >
                                                                <label>
                                                                    {text("New password (min 6 characters)", "Bagong password (hindi bababa sa 6 na character)")}
                                                                    <input
                                                                        type="password"
                                                                        autoComplete="new-password"
                                                                        value={s.resetChildPassword}
                                                                        aria-invalid={Boolean(s.resetChildFieldErrors.password?.length)}
                                                                        onChange={e => a.setResetChildPassword(e.target.value)}
                                                                    />
                                                                    <FieldErrors errors={s.resetChildFieldErrors.password} />
                                                                </label>
                                                                <label>
                                                                    {text("Confirm new password", "Kumpirmahin ang bagong password")}
                                                                    <input
                                                                        type="password"
                                                                        autoComplete="new-password"
                                                                        value={s.resetChildConfirmPassword}
                                                                        aria-invalid={Boolean(s.resetChildFieldErrors.confirmPassword?.length)}
                                                                        onChange={e => a.setResetChildConfirmPassword(e.target.value)}
                                                                    />
                                                                    <FieldErrors errors={s.resetChildFieldErrors.confirmPassword} />
                                                                </label>
                                                                <div className="field-row">
                                                                    <button type="submit" className="primary" disabled={s.childBusy}>
                                                                        {text("Update password", "Baguhin ang password")}
                                                                    </button>
                                                                    <button type="button" disabled={s.childBusy} onClick={a.cancelResetChildPassword}>
                                                                        {text("Cancel", "Kanselahin")}
                                                                    </button>
                                                                </div>
                                                            </form>
                                                        )}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </>
                                )}

                                <button ref={addChildButtonRef} type="button" className="min-h-11" aria-expanded={showChildForm} aria-controls="add-child-form" onClick={() => { setShowChildForm(true); requestAnimationFrame(() => childNameRef.current?.focus()); }}>{text("Add child account", "Magdagdag ng account ng bata")}</button>
                                <form
                                    id="add-child-form"
                                    hidden={!showChildForm}
                                    noValidate
                                    onSubmit={e => {
                                        e.preventDefault();
                                        void a.provisionChildAccount().then(ok => {
                                            if (ok) {
                                                setShowChildForm(false);
                                                requestAnimationFrame(() => childStatusRef.current?.focus());
                                            }
                                        });
                                    }}
                                >
                                    <label>
                                        {text("Assigned cloud board (optional)", "Nakatalagang cloud board (opsyonal)")}
                                        <select
                                            value={s.childProfileId}
                                            aria-invalid={Boolean(
                                                s.childFieldErrors.profileId?.length,
                                            )}
                                            onChange={e => a.setChildProfileId(e.target.value)}
                                        >
                                            <option value="">{text("No board assigned (assign later)", "Walang nakatalagang board (italaga mamaya)")}</option>
                                            {s.ownedCloudProfiles.map(cp => (
                                                <option key={cp.id} value={cp.id}>
                                                    {cp.name}
                                                </option>
                                            ))}
                                        </select>
                                        <FieldErrors errors={s.childFieldErrors.profileId} />
                                    </label>

                                    <label>
                                        {text("Child name", "Pangalan ng bata")}
                                        <input
                                            type="text"
                                            name="childName"
                                            ref={childNameRef}
                                            autoComplete="off"
                                            value={s.childName}
                                            aria-invalid={Boolean(
                                                s.childFieldErrors.name?.length,
                                            )}
                                            onChange={e => a.setChildName(e.target.value)}
                                            placeholder={text("e.g., Lily", "hal., Lily")}
                                        />
                                        <FieldErrors errors={s.childFieldErrors.name} />
                                    </label>

                                    <label>
                                        {text("Username", "Username")}
                                        <input
                                            type="text"
                                            name="childUsername"
                                            autoComplete="off"
                                            value={s.childUsername}
                                            aria-invalid={Boolean(
                                                s.childFieldErrors.username?.length,
                                            )}
                                            onChange={e => a.setChildUsername(e.target.value)}
                                            placeholder={text("e.g., lily", "hal., lily")}
                                        />
                                        <FieldErrors errors={s.childFieldErrors.username} />
                                    </label>

                                    <label>
                                        {text("Email (optional)", "Email (opsyonal)")}
                                        <input
                                            type="email"
                                            name="childEmail"
                                            autoComplete="off"
                                            value={s.childEmail}
                                            aria-invalid={Boolean(
                                                s.childFieldErrors.email?.length,
                                            )}
                                            onChange={e => a.setChildEmail(e.target.value)}
                                            placeholder={text("Optional — child can sign in with username", "Opsyonal — maaaring mag-sign in gamit ang username")}
                                        />
                                        <FieldErrors errors={s.childFieldErrors.email} />
                                    </label>

                                    <label>
                                        {text("Password (min 6 characters)", "Password (hindi bababa sa 6 na character)")}
                                        <input
                                            type="password"
                                            name="childPassword"
                                            autoComplete="new-password"
                                            value={s.childPassword}
                                            aria-invalid={Boolean(
                                                s.childFieldErrors.password?.length,
                                            )}
                                            onChange={e => a.setChildPassword(e.target.value)}
                                            placeholder={text("Enter password", "Ilagay ang password")}
                                        />
                                        <FieldErrors errors={s.childFieldErrors.password} />
                                    </label>

                                    <label>
                                        {text("Confirm password", "Kumpirmahin ang password")}
                                        <input
                                            type="password"
                                            name="childConfirmPassword"
                                            autoComplete="new-password"
                                            value={s.childConfirmPassword}
                                            aria-invalid={Boolean(
                                                s.childFieldErrors.confirmPassword?.length,
                                            )}
                                            onChange={e =>
                                                a.setChildConfirmPassword(e.target.value)
                                            }
                                            placeholder={text("Re-enter password", "Ilagay muli ang password")}
                                        />
                                        <FieldErrors
                                            errors={s.childFieldErrors.confirmPassword}
                                        />
                                    </label>

                                    <div className="field-row">
                                        <button
                                            type="submit"
                                            className="primary"
                                            disabled={s.childBusy}
                                        >
                                            {s.childBusy
                                                ? text("Creating child account…", "Ginagawa ang account ng bata…")
                                                : text("Create child account", "Gumawa ng account ng bata")}
                                        </button>
                                        <button type="button" disabled={s.childBusy} onClick={() => { a.clearChildProvisionDraft(); setShowChildForm(false); addChildButtonRef.current?.focus(); }}>{text("Cancel", "Kanselahin")}</button>
                                    </div>
                                </form>

                                {s.childStatus && (
                                    <div className="space-y-1">
                                        <p
                                            ref={childStatusRef}
                                            tabIndex={-1}
                                            role={s.childStatus.ok ? "status" : "alert"}
                                            className={
                                                s.childStatus.ok ? "text-emerald-800" : "text-rose-700"
                                            }
                                        >
                                            {translateSettingsMessage(s.childStatus.message, language)}
                                        </p>
                                        {s.childStatus.ok && s.lastCreatedChild && (
                                            <div className="field-row">
                                                <button
                                                    type="button"
                                                    onClick={() => void a.copyChildSignInInfo()}
                                                >
                                                    {text("Copy username", "Kopyahin ang username")}
                                                </button>
                                                {s.childCopyFeedback && (
                                                    <span role="status" className="text-xs text-emerald-800">
                                                        {translateSettingsMessage(s.childCopyFeedback, language)}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                        </section>
                    </fieldset>

                    <fieldset hidden={s.tab !== "experiments"}>
                        <legend>{text("Toggle features", "Mga Feature")}</legend>
                        <p>
                            {text("Disabling a feature hides its entry points without deleting saved content.", "Kapag pinatay ang isang feature, nakatago ang mga kontrol nito at nananatili ang naka-save na nilalaman.")}
                        </p>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.animation ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ animation: e.target.checked })
                                }
                            />{" "}
                            {text("Animated GIF symbols (suppressed when reduced motion is enabled)", "Mga animated na GIF na simbolo (nakatago kapag naka-enable ang reduced motion)")}
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.vibration ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ vibration: e.target.checked })
                                }
                            />{" "}
                            {text("Short tap vibration (", "Maikling vibration kapag pinindot (")}
                            {isVibrationSupported()
                                ? text("supported on this device", "suportado ng device na ito")
                                : text("not supported on this browser", "hindi suportado ng browser na ito")}
                            )
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.categoryWheel ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ categoryWheel: e.target.checked })
                                }
                            />{" "}
                            {text("Category wheel (touch and hold a tile or board space, right-click, or Shift+F10)", "Category wheel (pindutin nang matagal ang isang tile o bahagi ng board, mag-right-click, o pindutin ang Shift+F10)")}
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.scribblePractice ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ scribblePractice: e.target.checked })
                                }
                            />{" "}
                            {text("Scribble & handwriting practice area (Puter / Tesseract / Local OCR)", "Lugar ng pagsasanay sa pagsulat (Puter / Tesseract / Local OCR)")}
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.parentChildChat ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ parentChildChat: e.target.checked })
                                }
                            />{" "}
                            {text("Parent–child chat (real-time with local fallback)", "Chat ng magulang at bata (real-time na may lokal na alternatibo)")}
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.pinnedVocabulary ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ pinnedVocabulary: e.target.checked })
                                }
                            />{" "}
                            {text("Pinned core vocabulary bar", "Bar ng mga naka-pin na pangunahing salita")}
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                checked={s.featureFlags?.childBoardLayout ?? false}
                                onChange={e =>
                                    a.setFeatureFlags({ childBoardLayout: e.target.checked })
                                }
                            />{" "}
                            {text("Child view board layout settings control", "Kontrol sa ayos ng board sa view ng bata")}
                        </label>
                    </fieldset>
                </>
            )}
            </div>
        </Modal>
    );
}
