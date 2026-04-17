import type { RawPlaceContext } from "@wayfare/shared";

function parseCoordinatesFromUrl(url: string) {
  const coordinateMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (!coordinateMatch) {
    return undefined;
  }

  return {
    lat: Number(coordinateMatch[1]),
    lng: Number(coordinateMatch[2]),
  };
}

function getText(selectors: string[]) {
  for (const selector of selectors) {
    const element = document.querySelector<HTMLElement>(selector);
    const text = element?.innerText?.trim();
    if (text) {
      return text;
    }
  }

  return undefined;
}

export function extractDestinationContext(): RawPlaceContext {
  const url = window.location.href;
  const coordinates = parseCoordinatesFromUrl(url);
  const rawName =
    getText(["h1.DUwDvf", "h1"]) ??
    document.title.replace(" - Google Maps", "").trim();
  const rawAddress = getText([
    'button[data-item-id="address"]',
    '[data-item-id="address"]',
    '[aria-label*="Address"]',
  ]);

  const confidence =
    rawName && rawAddress && coordinates
      ? "high"
      : rawName && (rawAddress || coordinates)
        ? "medium"
        : "low";

  return {
    rawName,
    rawAddress,
    lat: coordinates?.lat,
    lng: coordinates?.lng,
    url,
    confidence,
    source: "google_maps",
  };
}
