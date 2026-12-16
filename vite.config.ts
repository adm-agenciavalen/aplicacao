import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// Builds a standalone Node.js server in .output/ (entry: .output/server/index.mjs),
// which is what Hostinger's Node.js hosting runs.
export default defineConfig({
  server: { port: 3000 },
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
  },
  ssr: {
    // The MySQL driver is a Node.js package; keep it out of the bundle.
    external: ["mysql2", "mysql2/promise"],
  },
  plugins: [
    tsConfigPaths(),
    tanstackStart({
      // src/server.ts wraps the SSR handler with the friendly error page.
      server: { entry: "server" },
    }),
    nitro({ preset: "node-server" }),
    viteReact(),
    tailwindcss(),
  ],
});
