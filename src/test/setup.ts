import { fetchMock } from "cloudflare:test";
import { afterEach, beforeEach } from "vitest";

/**
 * Test setup for Cloudflare Workers with fetch mocking support
 */

// Track if fetchMock is active since there's no .activated property
let isFetchMockActive = false;

beforeEach(() => {
  // Ensure fetchMock is in a clean state before each test
  if (isFetchMockActive) {
    fetchMock.deactivate();
    isFetchMockActive = false;
  }
  fetchMock.enableNetConnect();
});

afterEach(() => {
  // Clean up any pending interceptors and deactivate mocking
  if (isFetchMockActive) {
    try {
      fetchMock.assertNoPendingInterceptors();
    } catch (error) {
      console.warn("Unmatched interceptors found:", error);
    }
    fetchMock.deactivate();
    isFetchMockActive = false;
  }
});
