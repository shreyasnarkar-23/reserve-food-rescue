import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { storageService, LocalStorageService } from "@/lib/services/storage";

export async function GET(
  req: NextRequest,
  context: { params: { key: string } | Promise<{ key: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required to access verification documents" },
        { status: 401 }
      );
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Administrator privileges required to access verification documents" },
        { status: 403 }
      );
    }

    const resolvedParams = await Promise.resolve(context.params);
    const rawKey = resolvedParams.key;
    if (!rawKey) {
      return NextResponse.json({ error: "Document key required" }, { status: 400 });
    }

    const key = decodeURIComponent(rawKey);

    // Prevent directory traversal or protocol injection
    if (
      key.includes("..") ||
      key.startsWith("/") ||
      key.includes("://") ||
      key.startsWith("data:")
    ) {
      return NextResponse.json({ error: "Invalid document path" }, { status: 400 });
    }

    // If running with local storage adapter, retrieve buffer from in-memory cache
    const localFile = LocalStorageService.getLocalFile(key);
    if (localFile) {
      return new NextResponse(new Uint8Array(localFile.buffer), {
        status: 200,
        headers: {
          "Content-Type": localFile.mimeType || "application/pdf",
          "Content-Disposition": `inline; filename="${key.split("/").pop() || "document.pdf"}"`,
          "Cache-Control": "private, no-cache, no-store, must-revalidate",
        },
      });
    }

    // Verify key is registered in database records
    const receiverWithDoc = await prisma.receiverProfile.findFirst({
      where: { registrationDocUrl: key },
    });

    if (!receiverWithDoc) {
      return NextResponse.json(
        { error: "Document not found or expired from storage" },
        { status: 404 }
      );
    }

    // In production S3/Neon storage, redirect authorized admin to freshly generated short-lived presigned URL
    try {
      const presignedUrl = await storageService.getAccessUrl(key, true);
      if (presignedUrl && !presignedUrl.startsWith("/api/documents/")) {
        return NextResponse.redirect(presignedUrl, 302);
      }
    } catch (e: any) {
      console.error("Presigned URL lookup error:", e);
    }

    return NextResponse.json(
      { error: "Document not found or expired from storage" },
      { status: 404 }
    );
  } catch (err: any) {
    console.error("Document proxy error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to retrieve document" },
      { status: 500 }
    );
  }
}
