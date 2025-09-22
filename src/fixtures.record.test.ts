import { describe, it } from "vitest";
import { NodeRecorder } from "./test/node-recorder";

/**
 * These tests run in Node.js environment and generate fixture files
 * Run with: vitest run --config vitest.node.config.ts
 */
describe("Fixture Generation (Node.js)", () => {
  it("should record dummyjson.com/test response", async () => {
    const recorder = new NodeRecorder("./src", "dummyjson-test");

    const result = await recorder.record(async () => {
      const response = await fetch("https://dummyjson.com/test");
      return response.json();
    });

    console.log("Recorded result:", result);

    // Generate Workers-compatible fixture
    recorder.generateWorkersFixture();
  });

  it("should record API error responses", async () => {
    const recorder = new NodeRecorder("./src", "api-error-test");

    try {
      await recorder.record(async () => {
        const response = await fetch("https://httpstat.us/500");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
      });
    } catch (error) {
      console.log("Recorded error:", error);
      // This is expected for error cases
    }
  });
});
