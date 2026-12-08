import {
    CATEGORIES,
    CATEGORY_IDS,
    MODIFIED_FITZGERALD_CATALOGS,
    TOBII_DYNAVOX_CATALOGS,
    type CatalogBoard,
    type Tile,
} from "./board";

type CatalogName = Pick<CatalogBoard, "name" | "shortName">;
type NamedCatalog = CatalogName & Pick<CatalogBoard, "id" | "isBuiltIn">;
type InterfaceLanguage = "en" | "fil";

const defaultNames = new Map<string, CatalogName>();
defaultNames.set("home", { name: "Home", shortName: "Home" });
for (const id of CATEGORY_IDS) {
    defaultNames.set(id, { name: CATEGORIES[id].label, shortName: CATEGORIES[id].wheel });
}
for (const spec of [...MODIFIED_FITZGERALD_CATALOGS, ...TOBII_DYNAVOX_CATALOGS]) {
    defaultNames.set(spec.id, spec);
}

const filipinoNames = new Map<string, CatalogName>([
    ["home", { name: "Tahanan", shortName: "Tahanan" }],
    ["needs", { name: "Mga Pangangailangan / Emerhensiya", shortName: "Kailangan" }],
    ["actions", { name: "Mga Aksyon / Tugon", shortName: "Aksyon" }],
    ["people", { name: "Mga Tao", shortName: "Tao" }],
    ["feelings", { name: "Mga Damdamin", shortName: "Damdamin" }],
    ["mf-pronouns", { name: "Mga Panghalip at Tao", shortName: "Tao" }],
    ["mf-verbs", { name: "Mga Pandiwa / Aksyon", shortName: "Pandiwa" }],
    ["mf-descriptors", { name: "Mga Salitang Naglalarawan", shortName: "Katangian" }],
    ["mf-nouns", { name: "Mga Pangngalan / Bagay", shortName: "Bagay" }],
    ["mf-social", { name: "Mga Salita sa Pakikitungo", shortName: "Pakikitungo" }],
    ["mf-questions", { name: "Mga Salitang Pantanong", shortName: "Tanong" }],
    ["mf-little", { name: "Maiikling Salita / Salitang Panggramatika", shortName: "Maiikli" }],
    ["mf-places", { name: "Mga Lugar", shortName: "Lugar" }],
    ["td-pronouns", { name: "Mga Panghalip at Tao", shortName: "Tao" }],
    ["td-verbs", { name: "Mga Pandiwa / Aksyon", shortName: "Pandiwa" }],
    ["td-questions", { name: "Mga Salitang Pantanong", shortName: "Tanong" }],
    ["td-little", { name: "Maiikling Salita", shortName: "Maiikli" }],
    ["td-descriptors", { name: "Mga Salitang Naglalarawan", shortName: "Katangian" }],
    ["td-fringe", { name: "Karagdagang Bokabularyo / Mga Pangngalan", shortName: "Dagdag" }],
]);

export function getCatalogDisplayName(
    board: NamedCatalog,
    language: InterfaceLanguage,
    field: keyof CatalogName = "name",
): string {
    const savedName = board[field];
    if (language !== "fil" || !board.isBuiltIn) return savedName;
    if (defaultNames.get(board.id)?.[field] !== savedName) return savedName;
    return filipinoNames.get(board.id)?.[field] ?? savedName;
}

export function getFolderDisplayLabel(
    tile: Tile,
    targetBoard: NamedCatalog | undefined,
    language: InterfaceLanguage,
): string {
    if (
        tile.kind === "folder" &&
        targetBoard &&
        tile.targetBoardId === targetBoard.id &&
        tile.label === targetBoard.name
    ) {
        return getCatalogDisplayName(targetBoard, language);
    }
    return tile.label;
}
