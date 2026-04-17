export function observeMapChanges(onChange: () => void) {
  let lastHref = window.location.href;

  const observer = new MutationObserver(() => {
    if (window.location.href !== lastHref) {
      lastHref = window.location.href;
      onChange();
      return;
    }

    onChange();
  });

  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });

  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}
