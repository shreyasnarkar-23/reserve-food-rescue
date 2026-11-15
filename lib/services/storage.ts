/**
 * ReServe StorageService Abstraction
 * Supports Local/Memory storage for development and Supabase / S3 Object Storage for production.
 */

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
  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    isPrivate: boolean = false
  ): Promise<StorageUploadResult> {
    const uniqueKey = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const base64 = fileBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;

    return {
      url: dataUrl,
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

  async deleteFile(_key: string, _isPrivate?: boolean): Promise<boolean> {
    return true;
  }
}

/**
 * Supabase Storage Adapter for Production Deployment
 * Activated when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are configured.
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

    try {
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
        // For private documents, generate a time-limited signed URL
        publicUrl = await this.getAccessUrl(uniqueKey, true);
      }

      return {
        url: publicUrl,
        key: uniqueKey,
        isPrivate,
      };
    } catch (err: any) {
      console.warn("Supabase upload failed, falling back to local encoding:", err.message);
      const fallback = new LocalStorageService();
      return fallback.uploadFile(fileBuffer, fileName, mimeType, isPrivate);
    }
  }

  async getAccessUrl(key: string, isPrivate: boolean = false): Promise<string> {
    if (!isPrivate) {
      return `${this.supabaseUrl}/storage/v1/object/public/${this.publicBucket}/${key}`;
    }

    try {
      // Create signed URL valid for 60 minutes
      const signEndpoint = `${this.supabaseUrl}/storage/v1/object/sign/${this.privateBucket}/${key}`;
      const response = await fetch(signEndpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.serviceKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ expiresIn: 3600 }), // 1 hour
      });

      if (response.ok) {
        const data = await response.json();
        return `${this.supabaseUrl}/storage/v1${data.signedURL}`;
      }
    } catch (err) {
      console.error("Failed to sign Supabase URL:", err);
    }

    // Fallback URL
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
 * Factory function returning the appropriate storage service provider
 */
export function getStorageService(): IStorageService {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceKey) {
    return new SupabaseStorageService(supabaseUrl, serviceKey);
  }

  return new LocalStorageService();
}

export const storageService = getStorageService();
