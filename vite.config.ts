import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import jitPluginPkg from "@builder.io/vite-plugin-jsx-loc";

const jitPlugin = (jitPluginPkg as any).jitPlugin || jitPluginPkg;

export default defineConfig({
  root: path.resolve(__dirname, "client"), 
  
  plugins: [
    tailwindcss(), 
    typeof jitPlugin === "function" ? jitPlugin() : (jitPlugin as any).default?.() || [],
    react({
      babel: {
        plugins: [
          [
            "@babel/plugin-transform-runtime",
            {
              // 👈 تم حذف useESModules من هنا لحل المشكلة نهائياً
            },
          ],
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"), 
    },
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: false,
  },
  build: {
    outDir: path.resolve(__dirname, "dist/public"), 
    sourcemap: false,
    minify: "esbuild",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "wouter", "i18next", "react-i18next", "sonner"],
          supabase: ["@supabase/supabase-js"],
          ui: ["@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu"],
        },
      },
    },
  },
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV !== "production"),
  },
});