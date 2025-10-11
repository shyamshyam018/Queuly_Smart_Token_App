import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // expose network
    port: Number(process.env.PORT) || 5173, // use Render's port
  },
  build: {
    outDir: "dist", // default build output
  },
});
