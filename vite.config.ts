import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "esnext",
  },
  server: {
    host: true,
    allowedHosts: [".trycloudflare.com"],
  },
});
