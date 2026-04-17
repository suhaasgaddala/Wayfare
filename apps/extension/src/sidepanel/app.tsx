import type { SavedProfile, TripEstimateResponse } from "@wayfare/shared";
import { useEffect, useEffectEvent } from "react";
import { MESSAGE_TYPES } from "../lib/messaging/messages";
import { AlternatesCard } from "./components/alternates-card";
import { DestinationHeader } from "./components/destination-header";
import { HeroEtaCard } from "./components/hero-eta-card";
import { InlineNotice } from "./components/inline-notice";
import { LoadingSkeleton } from "./components/loading-skeleton";
import { RiskConfidenceCard } from "./components/risk-confidence-card";
import { RouteTimelineCard } from "./components/route-timeline-card";
import { SettingsDrawer } from "./components/settings-drawer";
import { TripBreakdownCard } from "./components/trip-breakdown-card";
import { getSelectedRoute, usePanelStore } from "./store/panel-store";

export function App() {
  const {
    destination,
    profile,
    estimate,
    rankingMode,
    status,
    errorMessage,
    settingsOpen,
    setContext,
    setEstimate,
    setStatus,
    setRankingMode,
    setProfile,
    setSettingsOpen,
  } = usePanelStore();

  const refreshContext = useEffectEvent(async () => {
    const context = await chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.getPanelContext,
    });
    setContext({
      destination: context.destination ?? null,
      profile: context.profile ?? profile,
    });
  });

  useEffect(() => {
    void refreshContext();

    const listener = (message: { type?: string; payload?: { destination?: unknown; profile?: SavedProfile } }) => {
      if (message.type !== MESSAGE_TYPES.panelContextUpdated || !message.payload) {
        return;
      }

      setContext({
        destination: (message.payload.destination as typeof destination) ?? null,
        profile: message.payload.profile ?? profile,
      });
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, [profile, refreshContext, setContext, destination]);

  const runEstimate = useEffectEvent(async (mode: "fastest_realistic" | "lowest_risk") => {
    setStatus("loading");
    setRankingMode(mode);

    try {
      const response = await chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.estimateTrip,
        payload: { rankingMode: mode },
      });

      if (response?.error) {
        throw new Error(response.error);
      }

      setEstimate(response as TripEstimateResponse);
      setStatus("ready");
    } catch (error) {
      setStatus(
        "error",
        error instanceof Error ? error.message : "Unable to estimate trip.",
      );
    }
  });

  const handleSaveProfile = async (nextProfile: SavedProfile) => {
    const response = await chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.saveProfile,
      payload: nextProfile,
    });
    if (response?.error) {
      throw new Error(response.error);
    }

    setProfile(response as SavedProfile);
    setSettingsOpen(false);
  };

  const selectedRoute = getSelectedRoute(estimate);

  return (
    <div className="panel-shell">
      <header className="topbar">
        <div>
          <p className="topbar__eyebrow">Wayfare</p>
          <strong>Travel intelligence layer</strong>
        </div>
        <button className="ghost-button" onClick={() => setSettingsOpen(true)} type="button">
          Settings
        </button>
      </header>

      <DestinationHeader
        destination={destination}
        profile={profile}
        onChangeHome={() => setSettingsOpen(true)}
      />

      {status === "loading" ? (
        <>
          <LoadingSkeleton variant="hero" />
          <LoadingSkeleton variant="card" />
        </>
      ) : null}

      {status !== "loading" ? (
        <>
          <HeroEtaCard
            route={selectedRoute}
            rankingMode={rankingMode}
            onRefresh={() => void runEstimate(rankingMode)}
            onModeChange={(mode) => void runEstimate(mode)}
            disabled={!destination || !profile.homeAddress}
          />

          {!profile.homeAddress ? (
            <InlineNotice
              tone="info"
              message="Add your home address in settings to unlock realistic door-to-door estimates."
            />
          ) : null}

          {destination?.confidence === "low" ? (
            <InlineNotice
              tone="warn"
              message="Wayfare found an approximate Maps destination. Refine the destination before trusting the ETA."
            />
          ) : null}

          {status === "error" && errorMessage ? (
            <InlineNotice tone="error" message={errorMessage} />
          ) : null}

          <RouteTimelineCard route={selectedRoute} />
          <TripBreakdownCard route={selectedRoute} />
          <RiskConfidenceCard route={selectedRoute} />
          <AlternatesCard routes={estimate?.alternates ?? []} />
        </>
      ) : null}

      <SettingsDrawer
        open={settingsOpen}
        profile={profile}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
