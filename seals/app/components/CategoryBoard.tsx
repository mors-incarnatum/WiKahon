"use client";

import Link from "next/link";
import { useCategoryBoardViewModel } from "@/viewmodels/useCategoryBoardViewModel";
import { useEditContext } from "@/viewmodels/useEditModeViewModel";
import BoardGrid from "./BoardGrid";
import CatalogManager from "./CatalogManager";
import TileEditor from "./TileEditor";

export default function CategoryBoard({ categoryId }: { categoryId: string }) {
    const { state: s, actions: a } = useCategoryBoardViewModel(categoryId);
    const edit = useEditContext();

    if (!s.board) {
        return (
            <section role="status">
                <h2>Catalog not found</h2>
                <p>This catalog may have been deleted or belongs to another device.</p>
                <Link href="/board">← Home</Link>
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
                    <span>Home</span>
                </Link>
                <h2>{s.board.name}</h2>
                {edit.state.isGuardian && (
                    <>
                        <button type="button" onClick={() => a.setPanel("add")}>+ Add words</button>
                        <button type="button" onClick={() => a.setPanel("manage")}>Manage catalogs</button>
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
