import { NextRequest, NextResponse } from "next/server";
import { analyzeFloorPlan } from "@/src/lib/gemini";

export const runtime = "nodejs"; // ensure this runs server-side, not edge

export async function POST(req: NextRequest) {
  try {
    const { base64Image, mimeType } = await req.json();

    if (!base64Image || !mimeType) {
      return NextResponse.json(
        { error: "Missing base64Image or mimeType" },
        { status: 400 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not set on the server" },
        { status: 500 },
      );
    }

    const result = await analyzeFloorPlan(base64Image, mimeType, apiKey);

    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/analyze] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unknown error during analysis",
      },
      { status: 500 },
    );
  }
}
