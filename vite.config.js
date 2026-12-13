import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import chatHandler from "./api/chat.js";

function localChatApi() {
  return {
    name: "local-chat-api",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (request, response, next) => {
        if (request.method !== "POST") {
          request.body = undefined;
          return chatHandler(request, response);
        }

        try {
          let rawBody = "";
          for await (const chunk of request) {
            rawBody += chunk;
            if (rawBody.length > 1024 * 1024) {
              response.statusCode = 413;
              response.end(JSON.stringify({ error: "Request body too large" }));
              return;
            }
          }
          request.body = rawBody ? JSON.parse(rawBody) : {};
          response.status = function (statusCode) {
            this.statusCode = statusCode;
            return this;
          };
          response.json = function (payload) {
            this.setHeader("Content-Type", "application/json");
            this.end(JSON.stringify(payload));
            return this;
          };
          await chatHandler(request, response);
        } catch (error) {
          if (error instanceof SyntaxError) {
            response.statusCode = 400;
            response.setHeader("Content-Type", "application/json");
            response.end(JSON.stringify({ error: "Invalid JSON request body" }));
            return;
          }
          next(error);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localChatApi()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
  },
});
