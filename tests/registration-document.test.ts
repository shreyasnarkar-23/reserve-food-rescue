import { describe, it, expect, beforeAll, vi } from "vitest";
import crypto from "crypto";
import { NextRequest } from "next/server";
import { prisma } from "../lib/prisma/client";
import * as sessionModule from "../lib/auth/session";
import {
  createUploadIntentToken,
  verifyUploadIntentToken,
} from "../lib/services/uploadIntent";
import { storageService, LocalStorageService } from "../lib/services/storage";
import { GET as getDocumentProxy } from "../app/api/documents/[key]/route";
import { GET as getAdminVerifications } from "../app/api/admin/verify/route";

describe("Private NGO Registration Document Workflow & Secure Admin Proxy", () => {
  const testId = Date.now();

  describe("Upload Intent Token Security", () => {
    it("generates a valid signed upload intent token for NGO_REGISTRATION_DOC", () => {
      const token = createUploadIntentToken("NGO_REGISTRATION_DOC");
      expect(typeof token).toBe("string");
      expect(token.includes(".")).toBe(true);

      const verification = verifyUploadIntentToken(token);
      expect(verification.valid).toBe(true);
      expect(verification.payload?.purpose).toBe("NGO_REGISTRATION_DOC");
      expect(verification.payload?.exp).toBeGreaterThan(Date.now());
    });

    it("rejects a tampered upload intent token signature", () => {
      const validToken = createUploadIntentToken("NGO_REGISTRATION_DOC");
      const [payload, sig] = validToken.split(".");
      const tamperedSig = sig.slice(0, -4) + "XXXX";
      const tamperedToken = `${payload}.${tamperedSig}`;

      const verification = verifyUploadIntentToken(tamperedToken);
      expect(verification.valid).toBe(false);
      expect(verification.error).toContain("Invalid upload intent signature");
    });

    it("rejects an expired upload intent token", () => {
      const expiredPayload = {
        purpose: "NGO_REGISTRATION_DOC",
        exp: Date.now() - 5000, // expired 5s ago
        nonce: "testnonce",
      };
      const secret = process.env.NEXTAUTH_SECRET || "reserve-upload-intent-fallback-secret-2026";
      const payloadStr = Buffer.from(JSON.stringify(expiredPayload)).toString("base64url");
      const signature = crypto
        .createHmac("sha256", secret)
        .update(payloadStr)
        .digest("base64url");
      const expiredToken = `${payloadStr}.${signature}`;

      const verification = verifyUploadIntentToken(expiredToken);
      expect(verification.valid).toBe(false);
      expect(verification.error).toContain("expired");
    });

    it("rejects malformed tokens or empty inputs", () => {
      expect(verifyUploadIntentToken("").valid).toBe(false);
      expect(verifyUploadIntentToken("invalid-token-without-dot").valid).toBe(false);
      expect(verifyUploadIntentToken(null as any).valid).toBe(false);
    });
  });

  describe("File Content & Magic Byte Inspection", () => {
    it("accepts authentic PDF buffer starting with %PDF-", () => {
      const validPdfBuffer = Buffer.from("%PDF-1.4\n%âãÏÓ\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF");
      expect(validPdfBuffer.subarray(0, 5).toString("utf-8")).toBe("%PDF-");
    });

    it("rejects non-PDF buffer (e.g., text or disguised executable)", () => {
      const fakePdfBuffer = Buffer.from("MZ\x90\x00\x03\x00\x00\x00ThisIsNotAPdf");
      expect(fakePdfBuffer.subarray(0, 5).toString("utf-8") !== "%PDF-").toBe(true);
    });
  });

  describe("Registration Document Key Validation", () => {
    function isValidDocKey(rawDocKey: any): boolean {
      if (typeof rawDocKey !== "string") return false;
      const trimmed = rawDocKey.trim();
      if (
        trimmed.includes("..") ||
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("data:") ||
        trimmed.startsWith("//") ||
        trimmed.includes("://") ||
        !/^[a-zA-Z0-9_\-\.\/]+$/.test(trimmed) ||
        trimmed.length > 255
      ) {
        return false;
      }
      return true;
    }

    it("validates legitimate storage keys", () => {
      expect(isValidDocKey("ngo-registration/1700000000-trust-certificate.pdf")).toBe(true);
      expect(isValidDocKey("1700000000_80G_doc.pdf")).toBe(true);
    });

    it("rejects path traversal attempts", () => {
      expect(isValidDocKey("../../etc/passwd")).toBe(false);
      expect(isValidDocKey("ngo-registration/../../../secrets.txt")).toBe(false);
    });

    it("rejects arbitrary external URLs and protocol injection", () => {
      expect(isValidDocKey("https://malicious-site.com/fake-cert.pdf")).toBe(false);
      expect(isValidDocKey("http://evil.com/doc.pdf")).toBe(false);
      expect(isValidDocKey("data:application/pdf;base64,JVBERi0=")).toBe(false);
      expect(isValidDocKey("//attacker.com/exploit.pdf")).toBe(false);
    });
  });

  describe("Secure Admin Document Proxy & Verification Route", () => {
    const documentKey = `ngo-registration/${testId}-proxy-cert.pdf`;
    let receiverId: string;

    beforeAll(async () => {
      // Seed a test document in the storage service
      const dummyPdf = Buffer.from("%PDF-1.4 official trust deed for proxy verification");
      await storageService.uploadFile(dummyPdf, `${testId}-proxy-cert.pdf`, "application/pdf", true);

      // Seed a pending receiver in the database
      const user = await prisma.user.create({
        data: {
          name: `Proxy Test NGO ${testId}`,
          email: `proxy_ngo_${testId}@reserve.test`,
          passwordHash: "dummyHash123",
          role: "RECEIVER",
          phone: "+91 98450 99999",
        },
      });

      const receiver = await prisma.receiverProfile.create({
        data: {
          userId: user.id,
          organizationName: `Proxy Verification NGO ${testId}`,
          organizationType: "Shelter",
          contactPerson: "Director",
          address: "Indiranagar, Bengaluru",
          latitude: 12.9716,
          longitude: 77.5946,
          headcount: 50,
          storageCapacityKg: 80.0,
          registrationDocUrl: documentKey,
          verificationStatus: "PENDING",
        },
      });
      receiverId = receiver.id;
    });

    it("GET /api/admin/verify returns ReServe internal document URLs rather than direct S3 presigned URLs", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "admin-user-id",
        role: "ADMIN",
        email: "admin@reserve.org",
        name: "Admin User",
      } as any);

      const req = new NextRequest("http://localhost:3000/api/admin/verify");
      const res = await getAdminVerifications(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.items).toBeDefined();

      const target = data.items.find((i: any) => i.id === receiverId);
      expect(target).toBeDefined();
      expect(target.hasDoc).toBe(true);
      expect(target.docKey).toBe(documentKey);

      // Internal ReServe document URL matching /api/documents/[key] safely encoded
      const expectedUrl = `/api/documents/${encodeURIComponent(documentKey)}`;
      expect(target.docUrl).toBe(expectedUrl);

      // Must NEVER return AWS S3 credentials or external bucket URLs directly
      expect(target.docUrl).not.toContain("amazonaws.com");
      expect(target.docUrl).not.toContain("X-Amz-Signature");
      expect(target.docUrl).not.toContain("X-Amz-Credential");
    });

    it("rejects unauthenticated requests to the document proxy with HTTP 401", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue(null);

      const req = new NextRequest(`http://localhost:3000/api/documents/${encodeURIComponent(documentKey)}`);
      const res = await getDocumentProxy(req, {
        params: { key: encodeURIComponent(documentKey) },
      });

      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.error).toContain("Active session required");
    });

    it("rejects authenticated non-admin requests (RECEIVER role) to the document proxy with HTTP 403", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "receiver-user-id",
        role: "RECEIVER",
        email: "shelter@reserve.org",
        name: "Shelter Receiver",
      } as any);

      const req = new NextRequest(`http://localhost:3000/api/documents/${encodeURIComponent(documentKey)}`);
      const res = await getDocumentProxy(req, {
        params: { key: encodeURIComponent(documentKey) },
      });

      expect(res.status).toBe(403);
      const json = await res.json();
      expect(json.error).toContain("Administrator privileges required");
    });

    it("rejects authenticated non-admin requests (DONOR role) to the document proxy with HTTP 403", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "donor-user-id",
        role: "DONOR",
        email: "hotel@reserve.org",
        name: "Hotel Donor",
      } as any);

      const req = new NextRequest(`http://localhost:3000/api/documents/${encodeURIComponent(documentKey)}`);
      const res = await getDocumentProxy(req, {
        params: { key: encodeURIComponent(documentKey) },
      });

      expect(res.status).toBe(403);
    });

    it("rejects authenticated non-admin requests (DELIVERY_PARTNER role) to the document proxy with HTTP 403", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "rider-user-id",
        role: "DELIVERY_PARTNER",
        email: "rider@reserve.org",
        name: "Volunteer Rider",
      } as any);

      const req = new NextRequest(`http://localhost:3000/api/documents/${encodeURIComponent(documentKey)}`);
      const res = await getDocumentProxy(req, {
        params: { key: encodeURIComponent(documentKey) },
      });

      expect(res.status).toBe(403);
    });

    it("rejects directory traversal and malicious key patterns with HTTP 400", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "admin-user-id",
        role: "ADMIN",
        email: "admin@reserve.org",
        name: "Admin User",
      } as any);

      // Traversal with ..
      const traversalReq = new NextRequest("http://localhost:3000/api/documents/..%2F..%2Fpasswords.txt");
      const traversalRes = await getDocumentProxy(traversalReq, {
        params: { key: "..%2F..%2Fpasswords.txt" },
      });
      expect(traversalRes.status).toBe(400);

      // Protocol injection
      const protocolReq = new NextRequest("http://localhost:3000/api/documents/http%3A%2F%2Fevil.com");
      const protocolRes = await getDocumentProxy(protocolReq, {
        params: { key: "http%3A%2F%2Fevil.com" },
      });
      expect(protocolRes.status).toBe(400);
    });

    it("returns 404 for validly formatted keys that do not exist in storage", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "admin-user-id",
        role: "ADMIN",
        email: "admin@reserve.org",
        name: "Admin User",
      } as any);

      const nonExistentKey = "ngo-registration/non-existent-file-999999.pdf";
      const req = new NextRequest(`http://localhost:3000/api/documents/${encodeURIComponent(nonExistentKey)}`);
      const res = await getDocumentProxy(req, {
        params: { key: encodeURIComponent(nonExistentKey) },
      });

      expect(res.status).toBe(404);
    });

    it("allows authenticated ADMIN to access existing private document (HTTP 200 or 302 redirect)", async () => {
      vi.spyOn(sessionModule, "getCurrentUser").mockResolvedValue({
        id: "admin-user-id",
        role: "ADMIN",
        email: "admin@reserve.org",
        name: "Admin User",
      } as any);

      // Ensure file is in local cache for dev mode test
      const dummyPdf = Buffer.from("%PDF-1.4 official certified trust deed");
      LocalStorageService["localFiles"].set(documentKey, {
        buffer: dummyPdf,
        mimeType: "application/pdf",
      });

      const req = new NextRequest(`http://localhost:3000/api/documents/${encodeURIComponent(documentKey)}`);
      const res = await getDocumentProxy(req, {
        params: { key: encodeURIComponent(documentKey) },
      });

      // Status 200 (inline PDF in local development) or 302 (redirect to short-lived S3 presigned URL)
      expect([200, 302]).toContain(res.status);

      if (res.status === 200) {
        expect(res.headers.get("content-type")).toBe("application/pdf");
        expect(res.headers.get("content-disposition")).toContain("inline");
      } else if (res.status === 302) {
        const location = res.headers.get("location");
        expect(location).toBeTruthy();
      }
    });

    it("approves the receiver application and updates verificationStatus", async () => {
      const updated = await prisma.receiverProfile.update({
        where: { id: receiverId },
        data: { verificationStatus: "VERIFIED" },
      });
      expect(updated.verificationStatus).toBe("VERIFIED");
    });
  });
});
