import crypto from "crypto";

const SECRET = process.env.NEXTAUTH_SECRET || "reserve-upload-intent-fallback-secret-2026";

export interface UploadIntentPayload {
  purpose: "NGO_REGISTRATION_DOC";
  exp: number;
  nonce: string;
}

/**
 * Creates a signed, time-limited upload intent token for pre-registration uploads.
 * Valid for 15 minutes.
 */
export function createUploadIntentToken(purpose: "NGO_REGISTRATION_DOC" = "NGO_REGISTRATION_DOC"): string {
  const payload: UploadIntentPayload = {
    purpose,
    exp: Date.now() + 15 * 60 * 1000, // 15 minutes
    nonce: crypto.randomBytes(16).toString("hex"),
  };

  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(payloadStr)
    .digest("base64url");

  return `${payloadStr}.${signature}`;
}

/**
 * Validates a signed upload intent token.
 */
export function verifyUploadIntentToken(
  token?: string | null
): { valid: boolean; payload?: UploadIntentPayload; error?: string } {
  if (!token || typeof token !== "string") {
    return { valid: false, error: "Missing upload intent authorization token" };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 2) {
    return { valid: false, error: "Malformed upload intent token" };
  }

  const [payloadStr, signature] = parts;

  try {
    const expectedSig = crypto
      .createHmac("sha256", SECRET)
      .update(payloadStr)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, error: "Invalid upload intent signature" };
    }

    const payload: UploadIntentPayload = JSON.parse(
      Buffer.from(payloadStr, "base64url").toString("utf8")
    );

    if (typeof payload.exp !== "number" || payload.exp < Date.now()) {
      return { valid: false, error: "Upload intent token has expired. Please re-select the file." };
    }

    if (payload.purpose !== "NGO_REGISTRATION_DOC") {
      return { valid: false, error: "Unauthorized upload purpose" };
    }

    return { valid: true, payload };
  } catch (err: any) {
    return { valid: false, error: "Failed to verify upload intent token" };
  }
}
