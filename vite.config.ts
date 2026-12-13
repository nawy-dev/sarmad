import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Relative asset paths support both the custom domain and GitHub Pages project URL.
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Register the worker ourselves so updates bypass the HTTP cache.
      injectRegister: null,
      registerType: "autoUpdate",
      filename: "sw.js",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "sarmad-192.png", "sarmad-512.png"],
      manifest: {
        id: "./",
        name: "سرمد | صفحة إهداء",
        short_name: "سرمد",
        description: "صفحة إهداء عربية للقراءة والذكر والدعاء.",
        lang: "ar",
        dir: "rtl",
        start_url: "./",
        scope: "./",
        display: "standalone",
        display_override: ["standalone"],
        prefer_related_applications: false,
        background_color: "#f4f5ef",
        theme_color: "#285b42",
        categories: ["lifestyle", "education"],
        icons: [
          {
            src: "./sarmad-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "./sarmad-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "./favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest,woff2}"],
        globIgnores: ["**/og-cover.png"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 4,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 12,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],
});
