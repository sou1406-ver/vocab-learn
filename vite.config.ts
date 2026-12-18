import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Vocab Learn",
        short_name: "Vocab Learn",
        lang: "vi",
        start_url: "/",
        display: "standalone",
        theme_color: "#ffffff",
        background_color: "#ffffff",
        icons: [192, 512].map((size) => ({
          src: "/icon-" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png}", "dictionary/index.json"],
        globIgnores: ["**/phaser*.js", "**/Roots-*.js"],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /\/dictionary\/\d+\.json$/,
            handler: "NetworkFirst",
            options: { cacheName: "dictionary-v2", networkTimeoutSeconds: 4 },
          },
        ],
      },
    }),
  ],
});
