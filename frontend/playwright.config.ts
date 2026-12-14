import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  timeout: 45000,
  outputDir: "../.qa/results",
  use: { channel: "chrome" },
  webServer: {
    command: "python -m uvicorn app.main:app --app-dir ../backend --port 8021",
    url: "http://127.0.0.1:8021/api/health",
    env: {
      DATABASE_URL: "sqlite:///../.qa/browser.db",
      UPLOAD_DIR: "../.qa/photos",
      ENVIRONMENT: "development",
    },
  },
});
