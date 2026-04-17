import type {
  RawPlaceContext,
  RankedRoute,
  SavedProfile,
  TripEstimateResponse,
} from "@wayfare/shared";
import { DEFAULT_PROFILE } from "@wayfare/shared";
import { create } from "zustand";

export type PanelStatus = "idle" | "detected" | "loading" | "ready" | "error";

interface PanelStore {
  destination: RawPlaceContext | null;
  profile: SavedProfile;
  estimate: TripEstimateResponse | null;
  rankingMode: "fastest_realistic" | "lowest_risk";
  status: PanelStatus;
  errorMessage?: string;
  settingsOpen: boolean;
  setContext: (input: { destination: RawPlaceContext | null; profile: SavedProfile }) => void;
  setStatus: (status: PanelStatus, errorMessage?: string) => void;
  setEstimate: (estimate: TripEstimateResponse | null) => void;
  setRankingMode: (rankingMode: PanelStore["rankingMode"]) => void;
  setProfile: (profile: SavedProfile) => void;
  setSettingsOpen: (settingsOpen: boolean) => void;
}

export const usePanelStore = create<PanelStore>((set) => ({
  destination: null,
  profile: DEFAULT_PROFILE,
  estimate: null,
  rankingMode: "fastest_realistic",
  status: "idle",
  settingsOpen: false,
  setContext: ({ destination, profile }) =>
    set({
      destination,
      profile,
      status: destination ? "detected" : "idle",
    }),
  setStatus: (status, errorMessage) => set({ status, errorMessage }),
  setEstimate: (estimate) => set({ estimate, status: estimate ? "ready" : "detected" }),
  setRankingMode: (rankingMode) => set({ rankingMode }),
  setProfile: (profile) => set({ profile }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
}));

export function getSelectedRoute(
  estimate: TripEstimateResponse | null,
): RankedRoute | null {
  return estimate?.bestRoute ?? null;
}
