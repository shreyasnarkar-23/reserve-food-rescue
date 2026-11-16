/**
 * ReServe StorageService Abstraction
 * Supports Local/Memory storage for development and Neon Object Storage (AWS S3-compatible) for production.
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export interface StorageUploadResult {
  url: string;
  key: string;
  isPrivate: boolean;
}

export interface IStorageService {
  uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    isPrivate?: boolean
  ): Promise<StorageUploadResult>;
  getAccessUrl(key: string, isPrivate?: boolean): Promise<string>;
  deleteFile(key: string, isPrivate?: boolean): Promise<boolean>;
}

/**
 * Local / Development Storage Adapter
 * Safely encodes in memory or creates local data URLs without external service dependencies.
 */
export class LocalStorageService implements IStorageService {
  private static localFiles = new Map<string, { buffer: Buffer; mimeType: string }>();

  static getLocalFile(key: string): { buffer: Buffer; mimeType: string } | undefined {
    return LocalStorageService.localFiles.get(key);
  }

  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    isPrivate: boolean = false
  ): Promise<StorageUploadResult> {
    const uniqueKey = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    LocalStorageService.localFiles.set(uniqueKey, { buffer: fileBuffer, mimeType });
    const base64 = fileBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;

    return {
      url: isPrivate ? `/api/documents/${encodeURIComponent(uniqueKey)}` : dataUrl,
      key: uniqueKey,
      isPrivate,
    };
  }

  async getAccessUrl(key: string, isPrivate: boolean = false): Promise<string> {
    if (isPrivate) {
      // In local development, private documents route through an authorized document proxy
      return `/api/documents/${encodeURIComponent(key)}`;
    }
    return `/uploads/${encodeURIComponent(key)}`;
  }

  async deleteFile(key: string, _isPrivate?: boolean): Promise<boolean> {
    LocalStorageService.localFiles.delete(key);
    return true;
  }
}

/**
 * Neon Object Storage Adapter (S3-Compatible)
 * Uses the official AWS S3 SDK with path-style access.
 * Activated when AWS_ENDPOINT_URL_S3 and AWS_ACCESS_KEY_ID are configured.
 */
export class NeonS3StorageService implements IStorageService {
  private s3Client: S3Client;
  private endpoint: string;
  private publicBucket: string;
  private privateBucket: string;

  constructor(config: {
    endpoint: string;
    accessKeyId: string;
    secretAccessKey: string;
    region?: string;
    publicBucket: string;
    privateBucket: string;
  }) {
    this.endpoint = config.endpoint.replace(/\/$/, "");
    this.publicBucket = config.publicBucket;
    this.privateBucket = config.privateBucket;

    this.s3Client = new S3Client({
      endpoint: this.endpoint,
      region: config.region || "us-east-1",
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      forcePathStyle: true, // Required for Neon Object Storage
    });
  }

  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    isPrivate: boolean = false
  ): Promise<StorageUploadResult> {
    const bucket = isPrivate ? this.privateBucket : this.publicBucket;
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueKey = `${Date.now()}-${sanitizedName}`;

    try {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: uniqueKey,
        Body: fileBuffer,
        ContentType: mimeType,
      });

      await this.s3Client.send(command);

      let publicUrl = "";
      if (!isPrivate) {
        // Path style: {endpoint}/{bucket}/{key}
        publicUrl = `${this.endpoint}/${bucket}/${uniqueKey}`;
      } else {
        // Private document: time-limited presigned URL (1 hour)
        publicUrl = await this.getAccessUrl(uniqueKey, true);
      }

      return {
        url: publicUrl,
        key: uniqueKey,
        isPrivate,
      };
    } catch (err: any) {
      // Never silently fall back to local data URLs in production storage failures
      console.error("Neon Object Storage upload failure:", err);
      throw new Error(`Neon Object Storage upload failed: ${err.message || err}`);
    }
  }

  async getAccessUrl(key: string, isPrivate: boolean = false): Promise<string> {
    const bucket = isPrivate ? this.privateBucket : this.publicBucket;

    if (!isPrivate) {
      return `${this.endpoint}/${bucket}/${key}`;
    }

    try {
      const getCommand = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      // 1-hour presigned time-limited URL for private documents
      return await getSignedUrl(this.s3Client, getCommand, { expiresIn: 3600 });
    } catch (err: any) {
      console.error("Neon presigned URL generation failure:", err);
      throw new Error(`Failed to generate presigned URL for private document: ${err.message || err}`);
    }
  }

  async deleteFile(key: string, isPrivate: boolean = false): Promise<boolean> {
    const bucket = isPrivate ? this.privateBucket : this.publicBucket;
    try {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      await this.s3Client.send(deleteCommand);
      return true;
    } catch (err: any) {
      console.error("Neon Object Storage delete failure:", err);
      return false;
    }
  }
}

/**
 * Supabase Storage Adapter
 * Preserved for compatibility without deleting or modifying existing projects.
 */
export class SupabaseStorageService implements IStorageService {
  private supabaseUrl: string;
  private serviceKey: string;
  private publicBucket: string;
  private privateBucket: string;

  constructor(
    supabaseUrl: string,
    serviceKey: string,
    publicBucket: string = "reserve-public",
    privateBucket: string = "reserve-private-docs"
  ) {
    this.supabaseUrl = supabaseUrl.replace(/\/$/, "");
    this.serviceKey = serviceKey;
    this.publicBucket = publicBucket;
    this.privateBucket = privateBucket;
  }

  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    isPrivate: boolean = false
  ): Promise<StorageUploadResult> {
    const bucket = isPrivate ? this.privateBucket : this.publicBucket;
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueKey = `${Date.now()}-${sanitizedName}`;

    const uploadEndpoint = `${this.supabaseUrl}/storage/v1/object/${bucket}/${uniqueKey}`;
    const response = await fetch(uploadEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.serviceKey}`,
        "Content-Type": mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(fileBuffer),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Supabase Storage upload failed: ${response.status} ${errorText}`);
    }

    let publicUrl = "";
    if (!isPrivate) {
      publicUrl = `${this.supabaseUrl}/storage/v1/object/public/${bucket}/${uniqueKey}`;
    } else {
      publicUrl = await this.getAccessUrl(uniqueKey, true);
    }

    return {
      url: publicUrl,
      key: uniqueKey,
      isPrivate,
    };
  }

  async getAccessUrl(key: string, isPrivate: boolean = false): Promise<string> {
    if (!isPrivate) {
      return `${this.supabaseUrl}/storage/v1/object/public/${this.publicBucket}/${key}`;
    }

    const signEndpoint = `${this.supabaseUrl}/storage/v1/object/sign/${this.privateBucket}/${key}`;
    const response = await fetch(signEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expiresIn: 3600 }),
    });

    if (response.ok) {
      const data = await response.json();
      return `${this.supabaseUrl}/storage/v1${data.signedURL}`;
    }

    return `/api/documents/${encodeURIComponent(key)}`;
  }

  async deleteFile(key: string, isPrivate: boolean = false): Promise<boolean> {
    const bucket = isPrivate ? this.privateBucket : this.publicBucket;
    try {
      const response = await fetch(`${this.supabaseUrl}/storage/v1/object/${bucket}/${key}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${this.serviceKey}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

/**
 * Factory function returning the appropriate storage service provider.
 * Priority:
 * 1. Neon Object Storage (when AWS_ENDPOINT_URL_S3 and AWS_ACCESS_KEY_ID are set)
 * 2. Supabase Storage (when NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set)
 * 3. LocalStorageService (default for local development)
 */
export function getStorageService(): IStorageService {
  const s3Endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const s3AccessKey = process.env.AWS_ACCESS_KEY_ID;
  const s3SecretKey = process.env.AWS_SECRET_ACCESS_KEY;
  const s3Region = process.env.AWS_REGION || "us-east-1";
  const neonPublicBucket = process.env.NEON_STORAGE_PUBLIC_BUCKET || "reserve-public";
  const neonPrivateBucket = process.env.NEON_STORAGE_PRIVATE_BUCKET || "reserve-private";

  // Check Neon S3 first
  if (s3Endpoint && s3AccessKey && s3SecretKey) {
    return new NeonS3StorageService({
      endpoint: s3Endpoint,
      accessKeyId: s3AccessKey,
      secretAccessKey: s3SecretKey,
      region: s3Region,
      publicBucket: neonPublicBucket,
      privateBucket: neonPrivateBucket,
    });
  }

  // Check Supabase if configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceKey && !supabaseUrl.includes("YOUR_PROJECT_URL")) {
    return new SupabaseStorageService(supabaseUrl, serviceKey);
  }

  // Default to local storage for zero-dependency local development
  return new LocalStorageService();
}

export const storageService = getStorageService();
