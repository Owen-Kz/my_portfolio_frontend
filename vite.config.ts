import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Read all variables for this config only. Nothing from here reaches the
  // client bundle unless it is copied to the two VITE_ names below.
  const env = loadEnv(mode, process.cwd(), "");

  const apiBase =
    env.VITE_API_URL || env.BACKEND_URL || "https://manga.asfischolar.org";
  const apiKey = env.VITE_CORS_API_KEY || env.CORS_API_KEY || "";

  // Vite exposes only VITE_ names. Copy the two values the frontend needs,
  // so no other CORS_ or BACKEND_ variable can leak into the bundle.
  process.env.VITE_API_URL = apiBase;
  process.env.VITE_CORS_API_KEY = apiKey;

  return {
    server: {
      host: "::",
      port: 8080,
      proxy: {
        '/api': {
          target: env.BACKEND_URL || 'https://shadow.asfischolar.org',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    },
    plugins: [
      react(),
      mode === 'development' && componentTagger(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
