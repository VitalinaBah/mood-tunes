import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: [
        "middleware/**/*.js",
        "services/**/*.js",
        "routes/**/*.js",
        "models/**/*.js",
      ],
      exclude: ["node_modules/**", "index.js"],
      thresholds: { lines: 75, functions: 75, branches: 65, statements: 75 },
    },
  },
});
