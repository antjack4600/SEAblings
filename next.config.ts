// Next.js configuration for SEAblings Only.
// Enables cacheComponents and partialPrefetching, wires Tailwind v4 into Turbopack, and sets
// global security headers. X-Frame-Options and CSP frame-ancestors block embedding of the app,
// while frame-src explicitly permits YouTube and Vimeo so user-posted video embeds render.
// connect-src is limited to self plus Google identity endpoints for Firebase email auth.
// No runtime inputs/outputs beyond the exported NextConfig object; changes affect every route.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Standalone output gives electron-builder a self-contained Node server to bundle
  // alongside the built UI, so the desktop app runs without npm/node on the user's PC.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => [
    {
      // Wildcard source applies these headers to every route in the app.
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        {
          key: "Content-Security-Policy",
          value:
            // frame-src is required for user-posted video embeds (PostCard renders
            // YouTube/Vimeo iframes); without it default-src 'self' blocks them.
            "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; img-src 'self' data: blob:; media-src 'self' blob: https:; font-src 'self'; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com; frame-ancestors 'none'",
        },
      ],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
