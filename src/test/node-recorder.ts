import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import nock from "nock";
import { dirname } from "path";

interface Fixture {
  [requestKey: string]: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: string;
  };
}

/**
 * Node.js-based recorder that can actually write files to disk
 * This runs in Node.js environment, not Workers
 */
export class NodeRecorder {
  private fixtures: Fixture = {};
  private fixturePath: string;

  constructor(
    private folder: string,
    private filename: string,
  ) {
    this.fixturePath = `${folder}/.fixtures/${filename}.json`;
  }

  /**
   * Record real HTTP requests using nock's recording feature
   */
  async record<T>(apiCall: () => Promise<T>): Promise<T> {
    // Check if fixture already exists
    if (existsSync(this.fixturePath)) {
      console.log(`📁 Fixture exists, loading: ${this.fixturePath}`);
      return this.loadFixture();
    }

    console.log(`🔴 Recording new fixture: ${this.fixturePath}`);

    // Use nock's recording feature
    const nockBack = nock.back;
    nockBack.fixtures = dirname(this.fixturePath);
    nockBack.setMode("record");

    const { nockDone, context } = await nockBack(`${this.filename}.json`);

    try {
      const result = await apiCall();
      nockDone();

      console.log(`💾 Recorded fixture: ${this.fixturePath}`);
      return result;
    } catch (error) {
      nockDone();
      throw error;
    }
  }

  /**
   * Load existing fixture for replay
   */
  private loadFixture(): any {
    const content = readFileSync(this.fixturePath, "utf-8");
    return JSON.parse(content);
  }

  /**
   * Generate a Workers-compatible fixture file
   */
  generateWorkersFixture(): void {
    if (!existsSync(this.fixturePath)) {
      throw new Error(`Fixture not found: ${this.fixturePath}`);
    }

    // Convert nock fixture to our format
    const nockFixture = this.loadFixture();
    const workersFixture: Fixture = {};

    // Process nock format and convert to our format
    // This would need to be implemented based on nock's output format

    const workersFixturePath = `${this.folder}/.fixtures/${this.filename}-workers.json`;
    this.ensureDirectoryExists(workersFixturePath);
    writeFileSync(workersFixturePath, JSON.stringify(workersFixture, null, 2));

    console.log(`🔄 Generated Workers fixture: ${workersFixturePath}`);
  }

  private ensureDirectoryExists(filePath: string): void {
    const dir = dirname(filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }
}
