import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Read variables for this config only. The API key stays on the server:
  // the deployed site uses api/[...path].js, and the dev server adds the key
  // to proxied requests below. Nothing secret reaches the browser bundle.
  const env = loadEnv(mode, process.cwd(), "");

  const backendUrl = (
    env.BACKEND_URL || "https://manga.asfischolar.org"
  ).replace(/\/+$/, "");
  const apiKey = env.CORS_API_KEY || "";

  return {
    server: {
      host: "::",
      port: 8080,
      proxy: {
        // Same path the serverless function uses, so the app works the same
        // in development and in production.
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          headers: apiKey ? { 'X-API-Key': apiKey } : {},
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
