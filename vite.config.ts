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
        theme_color: "#141318",
        background_color: "#141318",
        icons: [
          ...[192, 512].map((size) => ({
            src: "/icon-" + size + ".png",
            sizes: size + "x" + size,
            type: "image/png",
          })),
          {
            src: "/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: [
          "**/*.{js,css,html,png,svg,woff2}",
          "dictionary/index.json",
          "episodes/*.json",
        ],
        globIgnores: [
          "**/phaser*.js",
          "**/Roots-*.js",
          "characters/**",
          "backgrounds/**",
        ],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern:
              /\/(characters|backgrounds|games|objects|memories|poses)\/.*\.(png|webp)$/,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "episode-art" },
          },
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
