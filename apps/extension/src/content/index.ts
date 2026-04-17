import { MESSAGE_TYPES } from "../lib/messaging/messages";
import { observeMapChanges } from "./dom-observers";
import { extractDestinationContext } from "./destination-extractor";
import { isGoogleMapsPlacePage } from "./maps-detector";

let debounceTimer: number | undefined;

function publishDestination() {
  const url = new URL(window.location.href);
  if (!isGoogleMapsPlacePage(url)) {
    return;
  }

  const destination = extractDestinationContext();
  chrome.runtime.sendMessage({
    type: MESSAGE_TYPES.destinationDetected,
    payload: destination,
  });
}

function schedulePublish() {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    publishDestination();
  }, 900);
}

schedulePublish();
observeMapChanges(schedulePublish);
