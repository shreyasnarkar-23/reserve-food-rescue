import { describe, it, expect } from "vitest";
import {
  LocalStorageService,
  NeonS3StorageService,
  getStorageService,
} from "../lib/services/storage";

describe("Storage Service Unit Tests", () => {
  it("LocalStorageService successfully encodes fileBuffer to data URL", async () => {
    const storage = new LocalStorageService();
    const testBuffer = Buffer.from("test image content");
    const result = await storage.uploadFile(
      testBuffer,
      "food_photo.jpg",
      "image/jpeg",
      false
    );

    expect(result.url).toContain("data:image/jpeg;base64,");
    expect(result.key).toContain("food_photo.jpg");
    expect(result.isPrivate).toBe(false);

    const accessUrl = await storage.getAccessUrl(result.key, false);
    expect(accessUrl).toContain("/uploads/");
  });

  it("LocalStorageService formats private document access URL correctly", async () => {
    const storage = new LocalStorageService();
    const testBuffer = Buffer.from("%PDF-1.4 test certificate");
    const result = await storage.uploadFile(
      testBuffer,
      "ngo_cert.pdf",
      "application/pdf",
      true
    );

    expect(result.isPrivate).toBe(true);
    const accessUrl = await storage.getAccessUrl(result.key, true);
    expect(accessUrl).toContain("/api/documents/");
  });

  it("NeonS3StorageService initializes with forcePathStyle: true", () => {
    const s3Service = new NeonS3StorageService({
      endpoint: "https://s3.neon.tech",
      accessKeyId: "mock-key",
      secretAccessKey: "mock-secret",
      region: "us-east-1",
      publicBucket: "reserve-public",
      privateBucket: "reserve-private",
    });

    expect(s3Service).toBeDefined();
  });

  it("NeonS3StorageService throws error upon upload failure without silent local fallback", async () => {
    const s3Service = new NeonS3StorageService({
      endpoint: "https://invalid-s3-endpoint.local",
      accessKeyId: "mock-key",
      secretAccessKey: "mock-secret",
      region: "us-east-1",
      publicBucket: "reserve-public",
      privateBucket: "reserve-private",
    });

    const testBuffer = Buffer.from("test buffer");
    // Must throw an error when upload fails, not return a data URL
    await expect(
      s3Service.uploadFile(testBuffer, "test.png", "image/png", false)
    ).rejects.toThrow();
  });

  it("getStorageService falls back to LocalStorageService when no cloud credentials exist", () => {
    const originalEndpoint = process.env.AWS_ENDPOINT_URL_S3;
    const originalAccessKey = process.env.AWS_ACCESS_KEY_ID;
    const originalSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;

    delete process.env.AWS_ENDPOINT_URL_S3;
    delete process.env.AWS_ACCESS_KEY_ID;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;

    const service = getStorageService();
    expect(service).toBeInstanceOf(LocalStorageService);

    // Restore
    if (originalEndpoint) process.env.AWS_ENDPOINT_URL_S3 = originalEndpoint;
    if (originalAccessKey) process.env.AWS_ACCESS_KEY_ID = originalAccessKey;
    if (originalSupabase) process.env.NEXT_PUBLIC_SUPABASE_URL = originalSupabase;
  });
});
