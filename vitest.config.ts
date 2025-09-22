import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";
import { defineConfig } from "vitest/config";

// For fixture generation (Node.js environment)
const nodeConfig = defineConfig({
  test: {
    include: ["src/**/*.record.test.ts"],
    environment: "node",
  },
});

// For Workers testing (Workers environment)
const workersConfig = defineWorkersConfig({
  test: {
    include: ["src/**/*.test.ts"],
    exclude: ["src/**/*.record.test.ts"],
    setupFiles: ["src/test/setup.ts"],
    poolOptions: {
      workers: {
        wrangler: { configPath: "./wrangler.toml" },
      },
    },
  },
});

// Export workers config by default, but we can run node tests separately
export default workersConfig;
