import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "Wayfare",
  description:
    "Door-to-door international ETA estimates for destinations viewed in Google Maps.",
  version: "0.1.0",
  action: {
    default_title: "Wayfare",
  },
  permissions: ["sidePanel", "storage", "activeTab"],
  host_permissions: [
    "https://www.google.com/maps/*",
    "http://localhost:3000/*",
  ],
  background: {
    service_worker: "src/background/service-worker.ts",
    type: "module",
  },
  content_scripts: [
    {
      matches: ["https://www.google.com/maps/*"],
      js: ["src/content/index.ts"],
      run_at: "document_idle",
    },
  ],
  side_panel: {
    default_path: "src/sidepanel/index.html",
  },
  web_accessible_resources: [
    {
      resources: ["src/sidepanel/index.html"],
      matches: ["https://www.google.com/maps/*"],
    },
  ],
});
