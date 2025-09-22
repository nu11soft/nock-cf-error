import { fetchMock } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { fetchApiData } from "./index";
import { record } from "./test/record";

describe("fetchApiData with cloudflare:test", () => {
  it("should work with basic fetchMock", async () => {
    fetchMock.activate();
    fetchMock.disableNetConnect();

    fetchMock
      .get("https://dummyjson.com")
      .intercept({ path: "/test" })
      .reply(200, { status: "ok", method: "GET" });

    const result = await fetchApiData("https://dummyjson.com/test");
    expect(result).toEqual({
      status: "ok",
      method: "GET",
    });

    fetchMock.deactivate();
  });

  it("should demonstrate record/replay pattern", async () => {
    // This test shows the pattern even though our implementation is simplified
    const { stopRecording } = record("test", "simple-example");

    try {
      // In recording mode, this would capture the real response
      // In replay mode, this would return the captured response
      // For now, it returns our placeholder
      const result = await fetchApiData("https://api.example.com/data");

      // The result will be our placeholder since we're in recording mode
      expect(result).toHaveProperty("message");
      expect(result.message).toBe(
        "Recording mode - this would capture real responses",
      );
    } finally {
      stopRecording();
    }
  });
});
