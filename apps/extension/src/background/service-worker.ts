import type { RawPlaceContext, SavedProfile } from "@wayfare/shared";
import { DEFAULT_PROFILE } from "@wayfare/shared";
import {
  requestTripEstimate,
  validateHomeAddress,
} from "../lib/api-client/trips";
import { MESSAGE_TYPES } from "../lib/messaging/messages";
import { getStoredProfile, saveStoredProfile } from "../lib/storage/profile";

type PanelContext = {
  destination: RawPlaceContext | null;
  profile: SavedProfile;
  lastUpdatedAt?: string;
};

const stateByTab = new Map<number, PanelContext>();

async function getOrCreateContext(tabId: number): Promise<PanelContext> {
  const existing = stateByTab.get(tabId);
  if (existing) {
    return existing;
  }

  const profile = await getStoredProfile().catch(() => DEFAULT_PROFILE);
  const initialContext: PanelContext = {
    destination: null,
    profile,
  };
  stateByTab.set(tabId, initialContext);
  return initialContext;
}

async function broadcastPanelContext(tabId: number) {
  const context = await getOrCreateContext(tabId);
  await chrome.runtime.sendMessage({
    type: MESSAGE_TYPES.panelContextUpdated,
    payload: context,
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id ?? -1;

  if (message?.type === MESSAGE_TYPES.destinationDetected && tabId >= 0) {
    getOrCreateContext(tabId)
      .then((context) => {
        context.destination = message.payload as RawPlaceContext;
        context.lastUpdatedAt = new Date().toISOString();
        stateByTab.set(tabId, context);
        return chrome.sidePanel.setOptions({
          enabled: true,
          path: "src/sidepanel/index.html",
          tabId,
        });
      })
      .then(() => broadcastPanelContext(tabId))
      .catch((error) => console.error("wayfare.destination_detected_failed", error));

    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === MESSAGE_TYPES.getPanelContext) {
    chrome.tabs
      .query({ active: true, currentWindow: true })
      .then(async (tabs) => {
        const activeTab = tabs[0]?.id ?? tabId;
        const context = await getOrCreateContext(activeTab);
        sendResponse(context);
      })
      .catch(() =>
        sendResponse({
          destination: null,
          profile: DEFAULT_PROFILE,
        }),
      );

    return true;
  }

  if (message?.type === MESSAGE_TYPES.getProfile) {
    getStoredProfile()
      .then((profile) => sendResponse(profile))
      .catch(() => sendResponse(DEFAULT_PROFILE));
    return true;
  }

  if (message?.type === MESSAGE_TYPES.saveProfile) {
    const incomingProfile = message.payload as SavedProfile;
    validateHomeAddress({
      address: incomingProfile.homeAddress,
      lat: incomingProfile.homeLat,
      lng: incomingProfile.homeLng,
    })
      .then(async (validated) => {
        const nextProfile: SavedProfile = {
          ...incomingProfile,
          homeAddress: validated.home.formattedAddress,
          homeLat: validated.home.lat,
          homeLng: validated.home.lng,
        };

        return saveStoredProfile(nextProfile);
      })
      .then(async (profile) => {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const activeTab = tabs[0]?.id ?? tabId;
        const context = await getOrCreateContext(activeTab);
        context.profile = profile;
        stateByTab.set(activeTab, context);
        sendResponse(profile);
      })
      .catch((error) => sendResponse({ error: error instanceof Error ? error.message : "Unable to save profile." }));
    return true;
  }

  if (message?.type === MESSAGE_TYPES.estimateTrip) {
    chrome.tabs
      .query({ active: true, currentWindow: true })
      .then(async (tabs) => {
        const activeTab = tabs[0]?.id ?? tabId;
        const context = await getOrCreateContext(activeTab);
        if (!context.destination) {
          throw new Error("No Google Maps destination is currently detected.");
        }

        const estimate = await requestTripEstimate({
          destination: context.destination,
          profile: context.profile,
          rankingMode: message.payload?.rankingMode ?? "fastest_realistic",
        });

        sendResponse(estimate);
      })
      .catch((error) => {
        sendResponse({
          error: error instanceof Error ? error.message : "Unable to estimate trip.",
        });
      });

    return true;
  }

  return undefined;
});
