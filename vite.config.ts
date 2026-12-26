import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Relative paths, so the app works at a domain root or in a subfolder.
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["apple-touch-icon.png"],
      manifest: {
        name: "Ten Grand",
        short_name: "Ten Grand",
        description: "Score calculator for the dice game Ten Grand",
        display: "standalone",
        orientation: "portrait",
        background_color: "#0a3b2b",
        theme_color: "#0a3b2b",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
    }),
  ],
});
