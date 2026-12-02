import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Read only server binding settings; database credentials never enter the client.
  const backend = loadEnv(mode, path.resolve(import.meta.dirname, "../be"), "BACKEND_");
  const port = backend.BACKEND_PORT ?? "8000";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error("BACKEND_PORT must be an integer from 1 to 65535 in be/.env");
  }
  let host = backend.BACKEND_HOST || "127.0.0.1";
  if (host === "0.0.0.0") host = "127.0.0.1";
  if (host === "::") host = "::1";
  if (host.includes(":")) host = `[${host}]`;
  const target = `http://${host}:${port}`;
  const proxy = Object.fromEntries(
    ["/api", "/uploads", "/storage"].map((prefix) => [prefix, { target }]),
  );
  return {
  server: { port: 5174, strictPort: true, proxy },
  preview: { proxy },
  plugins: [
    react(),
    svgr(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  };
});
