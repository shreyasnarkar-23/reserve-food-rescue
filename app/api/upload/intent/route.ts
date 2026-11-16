import { NextResponse } from "next/server";
import { createUploadIntentToken } from "@/lib/services/uploadIntent";

export async function POST() {
  try {
    const token = createUploadIntentToken("NGO_REGISTRATION_DOC");
    return NextResponse.json({ success: true, token });
  } catch (err: any) {
    console.error("Failed to generate upload intent:", err);
    return NextResponse.json(
      { error: "Failed to issue pre-registration upload token" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const token = createUploadIntentToken("NGO_REGISTRATION_DOC");
    return NextResponse.json({ success: true, token });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to issue pre-registration upload token" },
      { status: 500 }
    );
  }
}
