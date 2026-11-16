import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth/session";
import { storageService } from "@/lib/services/storage";
import { verifyUploadIntentToken } from "@/lib/services/uploadIntent";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const documentType = (formData.get("type") as string) || "PUBLIC"; // PUBLIC or PRIVATE_DOCUMENT
    const intentToken =
      (formData.get("intentToken") as string) ||
      req.headers.get("x-upload-intent");

    // Pre-registration authentication check
    let isPreRegistrationUpload = false;
    if (!user) {
      if (!intentToken) {
        return NextResponse.json(
          { error: "Unauthorized: Active user session or pre-registration token required" },
          { status: 401 }
        );
      }

      const verification = verifyUploadIntentToken(intentToken);
      if (!verification.valid) {
        return NextResponse.json(
          { error: verification.error || "Invalid or expired pre-registration upload token" },
          { status: 401 }
        );
      }

      isPreRegistrationUpload = true;
    }

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File exceeds the 5MB maximum allowed limit" },
        { status: 400 }
      );
    }

    // Strict validation for pre-registration uploads: only PDF in PRIVATE_DOCUMENT
    if (isPreRegistrationUpload) {
      if (documentType !== "PRIVATE_DOCUMENT") {
        return NextResponse.json(
          { error: "Pre-registration uploads must be classified as PRIVATE_DOCUMENT" },
          { status: 400 }
        );
      }

      if (file.type !== "application/pdf") {
        return NextResponse.json(
          { error: "Registration certificates must be in PDF format" },
          { status: 400 }
        );
      }
    } else {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: "Invalid file type. Allowed formats: JPEG, PNG, WEBP, PDF" },
          { status: 400 }
        );
      }
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Deep content inspection: verify PDF magic bytes (%PDF-)
    if (file.type === "application/pdf") {
      if (buffer.length < 5 || buffer.subarray(0, 5).toString("utf-8") !== "%PDF-") {
        return NextResponse.json(
          { error: "Corrupted or invalid file format: Not a genuine PDF document" },
          { status: 400 }
        );
      }
    }

    const isPrivate = documentType === "PRIVATE_DOCUMENT";

    // For pre-registration NGO documents, generate a secured namespace key
    let fileNameToStore = file.name;
    if (isPreRegistrationUpload) {
      const randomSalt = crypto.randomBytes(8).toString("hex");
      fileNameToStore = `ngo-registration/${Date.now()}-${randomSalt}.pdf`;
    }

    const result = await storageService.uploadFile(
      buffer,
      fileNameToStore,
      file.type,
      isPrivate
    );

    return NextResponse.json({
      success: true,
      url: result.url,
      key: result.key,
      isPrivate: result.isPrivate,
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err?.message || "File upload processing failed" },
      { status: 500 }
    );
  }
}
