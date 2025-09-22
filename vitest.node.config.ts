import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.record.test.ts"],
    environment: "node",
  },
});
