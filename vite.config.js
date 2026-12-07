import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { localApiMiddleware } from "./local-api.mjs";

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: "local-api",
      apply: "serve",
      configureServer(server) {
        const env = loadEnv(mode, server.config.envDir, "");
        for (const key of [
          "CONTENT_API",
          "ADMIN_PASSWORD",
          "GIST_ID",
          "GITHUB_TOKEN",
          "GET_VISIT_COUNT_API",
          "UPDATE_VISIT_COUNT_API",
          "DRIVE_PROGRAMME_NOTES_FOLDER_ID",
          "DRIVE_GROUP_PHOTOS_FOLDER_ID",
          "DRIVE_FUNNY_MOMENTS_FOLDER_ID",
          "YOUTUBE_CHANNEL_HANDLE",
        ]) {
          if (env[key] !== undefined) process.env[key] = env[key];
        }
        server.middlewares.use(localApiMiddleware);
      },
    },
  ],
}));
