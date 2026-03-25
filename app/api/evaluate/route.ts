import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio") as Blob;
    const surahNumber = formData.get("surah_number") as string;
    const ayahStart = formData.get("ayah_start") as string;
    const ayahEnd = formData.get("ayah_end") as string;

    if (!audio || !surahNumber) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const aiServerUrl =
      request.headers.get("x-ai-server-url") || "http://localhost:8000";

    const aiFormData = new FormData();
    aiFormData.append("audio", audio, "recording.webm");
    aiFormData.append("surah_number", surahNumber);
    aiFormData.append("ayah_start", ayahStart);
    aiFormData.append("ayah_end", ayahEnd);

    const res = await fetch(`${aiServerUrl}/api/evaluate`, {
      method: "POST",
      body: aiFormData,
    });

    if (!res.ok) {
      throw new Error(`AI server responded with ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "AI evaluation failed. Is the AI server running?" },
      { status: 502 }
    );
  }
}
