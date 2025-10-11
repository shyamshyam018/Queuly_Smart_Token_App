import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // allow external connections
    port: Number(process.env.PORT) || 5173,
    strictPort: false, // optional: try next port if busy
  },
  preview: {
    allowedHosts: [
      "queuly-smart-frontend-2.onrender.com", // add your Render host here
      "localhost" // keep for local dev
    ],
  },
  build: {
    outDir: "dist",
  },
});
