import { crx } from "@crxjs/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import manifest from "./manifest.config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), crx({ manifest })],
    define: {
      __WAYFARE_API_BASE_URL__: JSON.stringify(
        env.VITE_WAYFARE_API_BASE_URL || "http://localhost:3000",
      ),
    },
  };
});
