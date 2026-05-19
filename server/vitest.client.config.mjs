import { defineConfig } from "vitest/config";
const clientRoot = "/tmp/moodtunes_client_test";
const clientModules = "/tmp/moodtunes_client_test/node_modules";
export default defineConfig({
  root: "/tmp",
  esbuild: { jsx: "automatic", jsxImportSource: "react" },
  server: { fs: { allow: ["/tmp", "/sessions"] } },
  test: {
    environment: "happy-dom",
    globals: true,
    root: clientRoot,
    setupFiles: ["./src/test/setup.js"],
    include: ["./src/test/**/*.test.{js,jsx}"],
    singleThread: true,
    testTimeout: 3000,
    hookTimeout: 3000,
    deps: { moduleDirectories: ["node_modules", clientModules] },
  },
  resolve: {
    alias: { "@": clientRoot + "/src" },
    modulePaths: [clientModules],
  },
});
