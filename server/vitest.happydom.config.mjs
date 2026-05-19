import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    environment: "happy-dom",
    globals: true,
    include: ["vitest.happydom.test.mjs"],
  },
});
