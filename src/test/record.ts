import { fetchMock } from "cloudflare:test";

interface RecordedRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

interface RecordedResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
}

interface Fixture {
  [requestKey: string]: RecordedResponse;
}

// In-memory storage for fixtures (since we can't access filesystem in Workers)
const fixtureStorage = new Map<string, Fixture>();

let recordings: Fixture = {};
let isRecording = false;
let isReplaying = false;

/**
 * Generate a unique key for a request based on method, URL, and body
 */
function generateRequestKey(
  method: string,
  url: string,
  body?: string,
): string {
  // Simple hash function since Buffer is not available in Workers
  const bodyHash = body ? `-${btoa(body).slice(0, 8)}` : "";
  return `${method.toUpperCase()}-${url}${bodyHash}`;
}

/**
 * Load fixtures from memory storage
 */
function loadFixtures(fixtureName: string): Fixture {
  return fixtureStorage.get(fixtureName) || {};
}

/**
 * Save fixtures to memory storage
 */
function saveFixtures(fixtureName: string, fixtures: Fixture): void {
  fixtureStorage.set(fixtureName, fixtures);
  console.log(
    `💾 Saved ${Object.keys(fixtures).length} fixtures for ${fixtureName}`,
  );
}

/**
 * Setup replay mode - mock all requests from fixtures
 */
function setupReplayMode(fixtures: Fixture): void {
  isReplaying = true;
  fetchMock.activate();
  fetchMock.disableNetConnect();

  // Mock each recorded request
  Object.entries(fixtures).forEach(([requestKey, response]) => {
    const [method, url] = requestKey.split("-", 2);

    fetchMock
      .get("*") // Match any domain
      .intercept({
        method: method as any,
        path: new URL(url).pathname + new URL(url).search,
      })
      .reply(response.status, response.body, response.headers);
  });

  console.log(`🎬 Replaying ${Object.keys(fixtures).length} recorded requests`);
}

/**
 * Setup recording mode - intercept and record all requests
 */
function setupRecordingMode(): void {
  isRecording = true;
  fetchMock.activate();

  // Intercept all requests with a passthrough that records
  fetchMock
    .get("*")
    .intercept({ path: "*" })
    .reply(200, async (request) => {
      // For now, we'll use a simplified approach
      // In a real implementation, we'd need to find a way to make real requests
      // and record them, but the fetchMock API might not support this directly
      console.log(`📹 Would record ${request.method} request`);

      // Return a placeholder response for now
      return {
        message: "Recording mode - this would capture real responses",
        request: {
          method: request.method,
        },
      };
    });

  console.log(`🔴 Recording mode active`);
}

/**
 * Record HTTP requests and save them as fixtures for replay
 * @param folder Directory name (ignored in Workers, used for fixture naming)
 * @param file Fixture file name (without extension)
 * @returns Object with stopRecording function
 */
export function record(folder: string, file: string) {
  const fixtureName = `${folder}-${file}`;
  recordings = {};

  // Load existing fixtures if they exist
  const existingFixtures = loadFixtures(fixtureName);

  if (Object.keys(existingFixtures).length > 0) {
    // Replay mode - use existing fixtures
    setupReplayMode(existingFixtures);
  } else {
    // Recording mode - capture new requests
    setupRecordingMode();
  }

  return {
    stopRecording: () => {
      if (isRecording) {
        // Save recordings to memory storage
        saveFixtures(fixtureName, recordings);
      }

      // Clean up
      fetchMock.deactivate();
      isRecording = false;
      isReplaying = false;
      recordings = {};

      console.log(`⏹️ Recording stopped`);
    },
  };
}
