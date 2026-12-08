"use client";

import { useCategoryWheelViewModel } from "@/viewmodels/useCategoryWheelViewModel";
import { useEditContext } from "@/viewmodels/useEditModeViewModel";
import { palette } from "@/app/theme";
import Modal from "./Modal";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { getCatalogDisplayName } from "@/lib/catalogDisplayNames";

export default function CategoryWheel({
    coords,
    onClose,
    onManage,
}: {
    coords: {
        x: number;
        y: number;
    };
    onClose: () => void;
    onManage: () => void;
}) {
    const { state: s, actions: a } = useCategoryWheelViewModel(onClose);
    const edit = useEditContext();
    const { language, text } = useInterfaceLanguageViewModel();

    return (
        <Modal
            label={text("Choose catalog", "Pumili ng katalogo")}
            onClose={onClose}
            className="category-wheel border-0 p-0 bg-transparent overflow-visible"
            style={{
                position: "fixed",
                margin: 0,
                left: `clamp(8px, ${coords.x - 150}px, calc(100vw - 308px))`,
                top: `clamp(8px, ${coords.y - 150}px, calc(100dvh - 308px))`,
                width: "min(300px, calc(100vw - 16px), calc(100dvh - 16px))",
            }}
        >
            {s.more ? (
                <div className="editor-modal">
                    <h2>{text("All catalogs", "Lahat ng katalogo")}</h2>
                    {s.catalogs.map(b => (
                        <button key={b.id} onClick={() => a.choose(b.id)}>
                            {getCatalogDisplayName(b, language)}
                        </button>
                    ))}
                    {edit.state.isGuardian && <button onClick={onManage}>{text("Manage catalogs", "Pamahalaan ang mga katalogo")}</button>}
                    <button onClick={onClose}>{text("Close", "Isara")}</button>
                </div>
            ) : (
                <>
                    <svg viewBox="0 0 300 300" aria-label={text("Catalog wheel", "Gulong ng mga katalogo")}>
                        <circle cx="150" cy="150" r="147" fill="white" />
                        {s.sectors.map((sector, i) => (
                            <g
                                key={sector.id}
                                role="button"
                                tabIndex={0}
                                aria-label={sector.board ? text(`Open ${getCatalogDisplayName(sector.board, language)}`, `Buksan ang ${getCatalogDisplayName(sector.board, language)}`) : text("More catalogs", "Iba pang katalogo")}
                                className="wheel-sector"
                                onClick={() => a.choose(sector.id)}
                                onKeyDown={e => a.onKeyDown(e, i)}
                            >
                                <path
                                    d={sector.path}
                                    fill={palette[sector.board?.colorKey ?? "slate"].bg}
                                    stroke={palette[sector.board?.colorKey ?? "slate"].border}
                                    className="wheel-sector-shape"
                                />
                                <text
                                    x={sector.x}
                                    y={sector.y}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    fontSize="11"
                                    fill={palette[sector.board?.colorKey ?? "slate"].text}
                                >
                                    {sector.board && getCatalogDisplayName(sector.board, language, "shortName") || text("More…", "Iba pa…")}
                                </text>
                            </g>
                        ))}
                    </svg>
                    {edit.state.isGuardian && (
                        <button
                            className="wheel-center absolute inset-0 m-auto h-[36%] w-[36%] rounded-full bg-white text-sm font-bold"
                            onClick={onManage}
                        >
                            {text("+ Catalog", "+ Katalogo")}
                        </button>
                    )}
                    <button
                        className="wheel-close"
                        onClick={onClose}
                        aria-label={text("Close catalog wheel", "Isara ang gulong ng mga katalogo")}
                    >
                        ✕
                    </button>
                </>
            )}
        </Modal>
    );
}
