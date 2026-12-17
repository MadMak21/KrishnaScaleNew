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
          // Start downloading CSS in the head. It blocks the page, but not the inline loader.
          const styles: string[] = [];
          const withPreloads = html.replace(/<link rel="stylesheet"[^>]+>/g, (link) => {
            styles.push(link);
            return link.replace('rel="stylesheet"', 'rel="preload" as="style"');
          });
          return withPreloads.replace(
            '<div id="root">',
            () => styles.join("\n") + '\n    <div id="root">',
          );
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
