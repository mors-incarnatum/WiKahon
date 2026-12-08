"use client";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { getCatalogDisplayName, getFolderDisplayLabel } from "@/lib/catalogDisplayNames";
import {
    ICONS,
    WORD_COLORS,
    isSpeechIcon,
    type ColorKey,
    type WordClass,
    type LanguageTag,
    type Tile,
} from "@/lib/board";
import { palette } from "@/app/theme";
import { useTileEditorViewModel, type TileEditorTarget } from "@/viewmodels/useTileEditorViewModel";
import { useMediaUrl } from "@/viewmodels/useMediaUrl";
import { TileVisual } from "./TileButton";
import Modal from "./Modal";

function WordGalleryItem({
    tile,
    selected,
    disabled,
    onSelect,
}: {
    tile: Tile;
    selected: boolean;
    disabled?: boolean;
    onSelect: () => void;
}) {
    const { text } = useInterfaceLanguageViewModel();
    const { src } = useMediaUrl(tile.iconName, tile.mediaId);
    return (
        <button
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={onSelect}
        >
            {isSpeechIcon(tile.iconName) && !tile.mediaId ? (
                <span aria-hidden="true" className="text-2xl">
                    💬
                </span>
            ) : src ? (
                <img src={src} alt="" />
            ) : null}
            <span>{tile.label}</span>
            {disabled && <span className="text-[10px] opacity-75">{text("On board", "Nasa board")}</span>}
        </button>
    );
}

export default function TileEditor(props: TileEditorTarget) {
    const { language, text } = useInterfaceLanguageViewModel();
    const { state: s, actions: a } = useTileEditorViewModel(props);
    const tabs = props.multi ? ["existing", "custom"] : ["existing", "custom", "folder"];
    return (
        <Modal label={text("Tile editor", "Editor ng tile")} onClose={props.onClose} className="editor-modal">
            <div className="modal-heading">
                <h2>{props.multi ? text("Add words to catalog", "Magdagdag ng mga salita sa catalog") : text("Customize tile", "I-customize ang tile")}</h2>
                <button type="button" onClick={props.onClose} aria-label={text("Close tile editor", "Isara ang editor ng tile")}>
                    ✕
                </button>
            </div>
            <div className="editor-columns">
                <div>
                    <div className="tab-row" role="tablist" aria-label={text("Tile type", "Uri ng tile")}>
                        {tabs.map(tab => (
                            <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={s.tab === tab}
                                onClick={() => a.setTab(tab)}
                            >
                                {tab === "existing" ? text("Existing words", "Mga salita") : tab === "custom" ? text("Create / Edit word", "Gumawa / Mag-edit ng salita") : text("Folder", "Folder")}
                            </button>
                        ))}
                    </div>

                    {s.tab === "existing" && (
                        <>
                            <label>
                                {text("Search words", "Maghanap ng salita")}
                                <input value={s.query} onChange={e => a.setQuery(e.target.value)} />
                            </label>
                            <div className="filter-pills">
                                <button type="button" aria-pressed={s.filter === "all"} onClick={() => a.setFilter("all")}>
                                    {text("All words", "Lahat ng salita")}
                                </button>
                                {s.catalogs.map(b => (
                                    <button
                                        key={b.id}
                                        type="button"
                                        aria-pressed={s.filter === b.id}
                                        onClick={() => a.setFilter(b.id)}
                                    >
                                        {getCatalogDisplayName(b, language, "shortName")}
                                    </button>
                                ))}
                            </div>
                            <div className="word-gallery">
                                {s.words.map(t => (
                                    <WordGalleryItem
                                        key={t.id}
                                        tile={t}
                                        selected={props.multi ? s.picked.includes(t.id) : s.selectedExisting?.id === t.id}
                                        disabled={Boolean(props.multi && s.alreadyOnBoardIds.has(t.id))}
                                        onSelect={() => a.chooseWord(t)}
                                    />
                                ))}
                            </div>
                            {s.words.length === 0 && <p>{text("No matching words.", "Walang katugmang salita.")}</p>}
                            <button
                                type="button"
                                className="primary"
                                disabled={props.multi ? !s.picked.length : !s.canSave}
                                onClick={a.saveExisting}
                            >
                                {props.multi ? text(`Add ${s.picked.length} selected words`, `Idagdag ang ${s.picked.length} napiling salita`) : text("Use selected word", "Gamitin ang napiling salita")}
                            </button>
                        </>
                    )}

                    {s.tab === "custom" && (
                        <>
                            {s.isEditingWord && s.usageCount > 1 && (
                                <p className="edit-notice" role="status">
                                    {text(`Used in ${s.usageCount} board slots. Saving updates all placements, or save as a new copy.`, `Ginagamit sa ${s.usageCount} puwesto sa board. Maa-update ang lahat kapag nag-save, o i-save bilang bagong kopya.`)}
                                </p>
                            )}
                            <label>
                                {text("Label", "Pangalan")}
                                <input value={s.customDraft.label} onChange={e => a.patch({ label: e.target.value })} />
                            </label>
                            <label>
                                {text("Spoken text (optional)", "Sasabihin (opsyonal)")}
                                <input
                                    value={s.customDraft.spokenText ?? ""}
                                    onChange={e => a.patch({ spokenText: e.target.value })}
                                    placeholder={text("Defaults to the label", "Pangalan ang gagamitin kung walang inilagay")}
                                />
                            </label>
                            <div className="field-row">
                                <label>
                                    {text("Language", "Wika")}
                                    <select
                                        value={s.customDraft.language ?? "fil"}
                                        onChange={e => a.setLanguage(e.target.value as LanguageTag)}
                                    >
                                        <option value="fil">Filipino</option>
                                        <option value="en">English</option>
                                        <option value="taglish">Taglish</option>
                                    </select>
                                </label>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={Boolean(s.customDraft.isQuickPhrase)}
                                        onChange={e => a.patch({ isQuickPhrase: e.target.checked })}
                                    />{" "}
                                    {text("Quick phrase", "Mabilis na parirala")}
                                </label>
                            </div>
                            <label>
                                {text("Catalog", "Catalog")}
                                <select value={s.customDraft.categoryId} onChange={e => a.patch({ categoryId: e.target.value })}>
                                    {s.customDraft.categoryId === "home" && <option value="home">{text("Home", "Tahanan")}</option>}
                                    {!s.catalogs.some(b => b.id === s.customDraft.categoryId) &&
                                        s.customDraft.categoryId !== "home" && (
                                            <option value={s.customDraft.categoryId}>{s.customDraft.categoryId}</option>
                                        )}
                                    {s.catalogs.map(b => (
                                        <option key={b.id} value={b.id}>
                                            {getCatalogDisplayName(b, language)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                {text("Color", "Kulay")}
                                <select
                                    value={s.customDraft.colorKey ?? ""}
                                    disabled={!s.canChooseTileColor}
                                    onChange={e => a.patch({ colorKey: (e.target.value || undefined) as ColorKey | undefined })}
                                >
                                    <option value="">{text("Use catalog color", "Gamitin ang kulay ng catalog")}</option>
                                    {Object.keys(palette).map(c => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            {!s.canChooseTileColor && <p>{text("The current color key sets this word’s color.", "Ang kasalukuyang color key ang nagtatakda ng kulay ng salitang ito.")}</p>}
                            <label>
                                {text("Word class (modified palette)", "Uri ng salita (binagong palette)")}
                                <select
                                    value={s.customDraft.wordClass ?? "other"}
                                    onChange={e => a.setWordClass(e.target.value as WordClass)}
                                >
                                    {Object.keys(WORD_COLORS).map(c => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <fieldset>
                                <legend>{text("Upload familiar photo (JPEG, PNG, WebP up to 10 MB)", "Mag-upload ng pamilyar na larawan (JPEG, PNG, WebP hanggang 10 MB)")}</legend>
                                <div className="field-row">
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        aria-label={text("Upload tile photo", "Mag-upload ng larawan ng tile")}
                                        onChange={e => {
                                            const file = e.target.files?.[0];
                                            e.currentTarget.value = "";
                                            void a.uploadPhoto(file);
                                        }}
                                    />
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={s.cropSquare}
                                            onChange={e => a.setCropSquare(e.target.checked)}
                                        />{" "}
                                        {text("Crop square", "Gawing parisukat")}
                                    </label>
                                    {s.customDraft.mediaId && (
                                        <button type="button" onClick={a.removePhoto}>
                                            {text("Remove photo", "Alisin ang larawan")}
                                        </button>
                                    )}
                                </div>
                                {s.uploadingPhoto && <p role="status">{text("Processing photo…", "Pinoproseso ang larawan…")}</p>}
                                {s.photoError && <p role="alert">{s.photoError}</p>}
                            </fieldset>

                            <fieldset>
                                <legend>{text("Choose a symbol", "Pumili ng simbolo")}</legend>
                                <div className="icon-gallery">
                                    <button
                                        type="button"
                                        aria-pressed={s.customDraft.iconName === null && !s.customDraft.mediaId}
                                        onClick={() => a.patch({ iconName: null })}
                                    >
                                        {text("Text only", "Teksto lamang")}
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={isSpeechIcon(s.customDraft.iconName)}
                                        onClick={() => a.patch({ iconName: "speech" })}
                                    >
                                        {text("💬 Speech", "💬 Pagsasalita")}
                                    </button>
                                    {ICONS.map(icon => (
                                        <button
                                            key={icon.name}
                                            type="button"
                                            aria-label={icon.label}
                                            aria-pressed={s.customDraft.iconName === icon.name}
                                            onClick={() => a.patch({ iconName: icon.name })}
                                        >
                                            <img src={icon.stillPath} alt="" />
                                            <span>{icon.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </fieldset>
                            <div className="field-row">
                                <button type="button" className="primary" disabled={!s.canSave} onClick={a.saveCustom}>
                                    {text("Save word", "I-save ang salita")}
                                </button>
                                {s.isEditingWord && (
                                    <button type="button" disabled={!s.canSave} onClick={a.saveCustomAsCopy}>
                                        {text("Save as new word", "I-save bilang bagong salita")}
                                    </button>
                                )}
                                {s.isEditingWord && !s.confirmDeleteWord && (
                                    <button
                                        type="button"
                                        className="danger"
                                        onClick={() => a.setConfirmDeleteWord(true)}
                                    >
                                        {text("Delete word", "Burahin ang salita")}
                                    </button>
                                )}
                            </div>
                            {s.isEditingWord && s.confirmDeleteWord && (
                                <div className="edit-notice" role="alert">
                                    <p>
                                        {text(`Delete “${s.customDraft.label}” permanently from your word library`, `Permanenteng burahin ang “${s.customDraft.label}” sa iyong library`)}
                                        {s.usageCount > 0 ? text(` (${s.usageCount} board ${s.usageCount === 1 ? "slot" : "slots"})`, ` (${s.usageCount} puwesto sa board)`) : ""}?
                                    </p>
                                    <div className="field-row">
                                        <button type="button" className="danger" onClick={a.deleteWord}>
                                            {text("Confirm delete", "Kumpirmahin ang pagbura")}
                                        </button>
                                        <button type="button" onClick={() => a.setConfirmDeleteWord(false)}>
                                            {text("Cancel", "Kanselahin")}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {s.tab === "folder" && !props.multi && (
                        <>
                            <p>{text("Open a catalog without clearing the sentence.", "Magbukas ng catalog nang hindi binubura ang pangungusap.")}</p>
                            <div className="filter-pills">
                                {s.catalogs.map(b => (
                                    <button
                                        key={b.id}
                                        type="button"
                                        aria-pressed={s.selectedFolder?.targetBoardId === b.id}
                                        onClick={() => a.chooseFolder(b.id)}
                                    >
                                        ▰ {getCatalogDisplayName(b, language)}
                                    </button>
                                ))}
                            </div>
                            {s.canCreateCatalog && (
                                <>
                                    <label>
                                        {text("New catalog name", "Pangalan ng bagong catalog")}
                                        <input value={s.folderName} onChange={e => a.setFolderName(e.target.value)} />
                                    </label>
                                    <button type="button" disabled={!s.folderName.trim()} onClick={a.createFolder}>
                                        {text("Create catalog", "Gumawa ng catalog")}
                                    </button>
                                </>
                            )}
                            <button
                                type="button"
                                className="primary"
                                disabled={!s.canSave}
                                onClick={a.saveFolder}
                            >
                                {text("Place folder", "Ilagay ang folder")}
                            </button>
                        </>
                    )}
                </div>
                <aside className="preview-panel">
                    <h3>{text("Live tile preview", "Preview ng tile")}</h3>
                    <div className="tile-preview">
                        <TileVisual
                            tile={s.preview}
                            color={s.previewColor}
                            displayLabel={getFolderDisplayLabel(s.preview, s.catalogs.find(b => b.id === s.preview.targetBoardId), language)}
                        />
                    </div>
                    {s.previewDestination && <p>{text("Destination", "Pupuntahan")}: {s.previewDestination}</p>}
                    <p>{s.preview.spokenText || getFolderDisplayLabel(s.preview, s.catalogs.find(b => b.id === s.preview.targetBoardId), language) || text("Choose a word or create your own.", "Pumili o gumawa ng salita.")}</p>
                    <button
                        type="button"
                        disabled={!s.canSave || s.preview.kind === "folder"}
                        onClick={a.testSpeak}
                    >
                        {text("🔊 Test speak", "🔊 Subukan ang pagsasalita")}
                    </button>
                </aside>
            </div>
        </Modal>
    );
}
