import nock from "nock";
import { describe, expect, it } from "vitest";
import { fetchApiData } from "./index";

describe("fetchApiData", () => {
  it("should fetch data successfully", async () => {
    // This test will fail to run due to nock incompatibility with Cloudflare Workers
    nock("https://api.example.com")
      .get("/data")
      .reply(200, { message: "success" });

    const result = await fetchApiData("https://api.example.com/data");
    expect(result).toEqual({ message: "success" });
  });
});
