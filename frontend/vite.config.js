import path from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// 配置 Vite 开发服务器与路径别名。
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
