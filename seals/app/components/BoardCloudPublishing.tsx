"use client";

import { AlertTriangle, CloudDownload, CloudUpload } from "lucide-react";
import type { useBoardSettingsViewModel } from "@/viewmodels/useBoardSettingsViewModel";
import { useInterfaceLanguageViewModel } from "@/viewmodels/useInterfaceLanguageViewModel";

type SettingsViewModel = ReturnType<typeof useBoardSettingsViewModel>;

type CloudState = Pick<SettingsViewModel["state"],
    | "cloudConfigured"
    | "cloudUser"
    | "cloudProfileId"
    | "cloudRevision"
    | "dirty"
    | "cloudConflict"
    | "conflictProfile"
    | "cloudBusy"
    | "cloudProfiles"
    | "childLoading"
    | "confirmDeleteCloudProfileId"
>;

type CloudActions = Pick<SettingsViewModel["actions"],
    | "publishActiveProfile"
    | "downloadCloudProfile"
    | "requestDeleteCloudProfile"
    | "cancelDeleteCloudProfile"
    | "deleteCloudProfile"
>;

export default function BoardCloudPublishing({
    state,
    actions,
    statusMessage,
}: {
    state: CloudState;
    actions: CloudActions;
    statusMessage?: string;
}) {
    const { text } = useInterfaceLanguageViewModel();
    const conflictProfile = state.conflictProfile;
    let draftStatus = text("No unpublished changes", "Walang pagbabagong i-publish");
    if (state.dirty) draftStatus = text("Changes to publish", "May babaguhing i-publish");
    let publishedVersion: string | number = text("Not published", "Hindi pa na-publish");
    if (state.cloudProfileId) publishedVersion = state.cloudRevision ?? 1;
    let publishLabel = text("Publish board", "I-publish ang board");
    if (state.cloudBusy) publishLabel = text("Working…", "Isinasagawa…");
    let emptyProfilesLabel = text("No cloud profiles loaded.", "Walang na-load na cloud profile.");
    if (state.childLoading) emptyProfilesLabel = text("Loading…", "Naglo-load…");

    return (
        <>
            <h3>{text("Cloud publishing", "Pag-publish sa cloud")}</h3>
            {!state.cloudConfigured && (
                <p>{text("Cloud sync is unavailable in this build. Local boards and backups remain available.", "Hindi available ang cloud sync sa bersyong ito. Available pa rin ang mga lokal na board at backup.")}</p>
            )}
            {state.cloudConfigured && !state.cloudUser && (
                <p>{text("Sign in to use cloud publishing.", "Mag-sign in para mag-publish sa cloud.")}</p>
            )}
            {state.cloudConfigured && state.cloudUser && (
                <div className="mt-3 space-y-4">
                    <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#DCEEFF] bg-[#F8FBFF] p-3 text-sm">
                        <div>
                            <dt className="text-slate-600">{text("Local draft", "Lokal na draft")}</dt>
                            <dd className="mt-1 font-semibold">{draftStatus}</dd>
                        </div>
                        <div>
                            <dt className="text-slate-600">{text("Published here", "Na-publish dito")}</dt>
                            <dd className="mt-1 font-semibold">{publishedVersion}</dd>
                        </div>
                    </dl>

                    {state.cloudConflict && (
                        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
                            <p className="flex items-start gap-2 font-semibold">
                                <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                                <span>{text("Cloud version changed", "Nagbago ang bersyon sa cloud")}</span>
                            </p>
                            <p className="mt-1">
                                {conflictProfile && text(`${conflictProfile.name} · cloud version ${conflictProfile.revision ?? 1}. Your draft is saved.`, `${conflictProfile.name} · bersyon sa cloud ${conflictProfile.revision ?? 1}. Naka-save ang iyong draft.`)}
                                {!conflictProfile && text("Your local draft is saved. Check the cloud profiles below.", "Naka-save ang iyong lokal na draft. Suriin ang mga cloud profile sa ibaba.")}
                            </p>
                            {conflictProfile && (
                                <button
                                    type="button"
                                    className="mt-2 inline-flex min-h-11 items-center gap-2"
                                    disabled={state.cloudBusy}
                                    onClick={() => void actions.downloadCloudProfile(conflictProfile)}
                                >
                                    <CloudDownload size={18} aria-hidden="true" />
                                    {text("Download as a separate copy", "I-download bilang hiwalay na kopya")}
                                </button>
                            )}
                        </div>
                    )}

                    <button
                        type="button"
                        className="primary inline-flex min-h-11 items-center gap-2"
                        disabled={state.cloudBusy}
                        onClick={() => void actions.publishActiveProfile()}
                    >
                        <CloudUpload size={18} aria-hidden="true" />
                        {publishLabel}
                    </button>

                    <div>
                            <h4 className="font-semibold">{text("Cloud profiles", "Mga cloud profile")}</h4>
                            {state.cloudProfiles.length === 0 && (
                                <p className="mt-2 text-sm text-slate-600">{emptyProfilesLabel}</p>
                            )}
                            {state.cloudProfiles.length > 0 && (
                            <ul className="mt-2 divide-y divide-slate-200 border-y border-slate-200">
                                {state.cloudProfiles.map(profile => (
                                    <li key={profile.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                        <span className="min-w-0 break-words">
                                            <strong>{profile.name}</strong>{" "}
                                            <span className="text-sm text-slate-600">{text("Version", "Bersyon")} {profile.revision ?? 1}</span>
                                        </span>
                                        <span className="flex flex-wrap gap-2">
                                            {(!state.cloudConflict || state.conflictProfile?.id !== profile.id) && (
                                                <button type="button" className="min-h-11" disabled={state.cloudBusy} onClick={() => void actions.downloadCloudProfile(profile)}>
                                                    {text("Download copy", "I-download ang kopya")}
                                                </button>
                                            )}
                                            {profile.owner_id === state.cloudUser?.id && state.confirmDeleteCloudProfileId === profile.id && (
                                                <>
                                                    <button type="button" className="min-h-11" disabled={state.cloudBusy} onClick={() => void actions.deleteCloudProfile(profile)}>
                                                        {text("Confirm delete", "Kumpirmahin ang pagbura")}
                                                    </button>
                                                    <button type="button" className="min-h-11" disabled={state.cloudBusy} onClick={actions.cancelDeleteCloudProfile}>
                                                        {text("Cancel", "Kanselahin")}
                                                    </button>
                                                </>
                                            )}
                                            {profile.owner_id === state.cloudUser?.id && state.confirmDeleteCloudProfileId !== profile.id && (
                                                <button type="button" className="min-h-11" disabled={state.cloudBusy} aria-label={text(`Delete ${profile.name} from cloud`, `Burahin ang ${profile.name} mula sa cloud`)} onClick={() => actions.requestDeleteCloudProfile(profile.id)}>
                                                    {text("Delete", "Burahin")}
                                                </button>
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            )}
                    </div>
                    <p className="text-sm text-slate-600 [overflow-wrap:anywhere]">
                        {text("Signed in as", "Naka-sign in bilang")} {state.cloudUser.email ?? state.cloudUser.id}
                    </p>
                </div>
            )}
            {statusMessage && <p className="mt-3 text-sm" role="status">{statusMessage}</p>}
        </>
    );
}
