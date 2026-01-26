// frontend/vite.config.js: Vite가 프로젝트를 어떻게 실행·빌드할지 정하는 설정 파일

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true
  }
});