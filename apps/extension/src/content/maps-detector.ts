export function isGoogleMapsPlacePage(url: URL) {
  return (
    url.hostname === "www.google.com" &&
    url.pathname.startsWith("/maps") &&
    (url.pathname.includes("/place/") || url.href.includes("/place/"))
  );
}
