"use client";

import Link from "next/link";
import { useCategoryBoardViewModel } from "@/viewmodels/useCategoryBoardViewModel";
import { useEditContext } from "@/viewmodels/useEditModeViewModel";
import BoardGrid from "./BoardGrid";
import CatalogManager from "./CatalogManager";
import TileEditor from "./TileEditor";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";
import { getCatalogDisplayName } from "@/lib/catalogDisplayNames";

export default function CategoryBoard({ categoryId }: { categoryId: string }) {
    const { state: s, actions: a } = useCategoryBoardViewModel(categoryId);
    const edit = useEditContext();
    const { language, text } = useInterfaceLanguageViewModel();

    if (!s.board) {
        return (
            <section role="status">
                <h2>{text("Catalog not found", "Hindi makita ang katalogo")}</h2>
                <p>{text("This catalog may have been deleted or belongs to another device.", "Maaaring nabura na ang katalogong ito o nasa ibang device ito.")}</p>
                <Link href="/board">← {text("Home", "Tahanan")}</Link>
            </section>
        );
    }

    return (
        <>
            <div className="catalog-toolbar">
                <Link href="/board" className="catalog-back-link">
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="m15 18-6-6 6-6" />
                    </svg>
                    <span>{text("Home", "Tahanan")}</span>
                </Link>
                <h2>{getCatalogDisplayName(s.board, language)}</h2>
                {edit.state.isGuardian && (
                    <>
                        <button type="button" onClick={() => a.setPanel("add")}>{text("+ Add words", "+ Magdagdag ng mga salita")}</button>
                        <button type="button" onClick={() => a.setPanel("manage")}>{text("Manage catalogs", "Pamahalaan ang mga katalogo")}</button>
                    </>
                )}
            </div>
            <BoardGrid boardId={categoryId} />
            {s.panel === "add" && edit.state.isGuardian && (
                <TileEditor boardId={categoryId} multi onClose={() => a.setPanel(null)} />
            )}
            {s.panel === "manage" && edit.state.isGuardian && (
                <CatalogManager onClose={() => a.setPanel(null)} />
            )}
        </>
    );
}
