import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";

export default defineConfig({
  build: { manifest: true },
  plugins: [
    TanStackRouterVite({ autoCodeSplitting: true }),
    {
      name: "early-loader",
      transformIndexHtml: {
        order: "post",
        handler(html) {
          // Let the inline loader paint before the application stylesheet arrives.
          const css = html.match(/<link rel="stylesheet"[^>]+>/g) || [];
          for (const link of css) html = html.replace(link, "");
          return html.replace("</body>", css.join("\n") + "</body>");
        },
      },
    },
    react(),
    tailwindcss(),
    tsconfigPaths(),
  ],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
