import { NextRequest, NextResponse } from "next/server";

interface TryOnRequest {
  imageDataUrl?: string;
  styleName?: string;
  beardStyle?: string;
  hairColor?: string;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "AI Hairstyle Try-On requires GEMINI_API_KEY in .env.local. Add your Google AI Studio key to enable photorealistic AI generation.",
          requiresKey: true,
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as TryOnRequest;
    if (!body.imageDataUrl || !body.styleName) {
      return NextResponse.json(
        { error: "Please provide a photo and select a hairstyle." },
        { status: 400 }
      );
    }

    const match = body.imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json(
        { error: "Invalid image format. Please upload a PNG or JPEG photo." },
        { status: 400 }
      );
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = [
      `Edit this portrait photo of the man to give him a realistic, barbershop-quality "${body.styleName}" haircut`,
      body.hairColor ? `in ${body.hairColor} hair colour` : "",
      body.beardStyle && body.beardStyle !== "Keep Current Beard"
        ? `with a ${body.beardStyle}`
        : "",
      "Keep his exact face, skin tone, facial features, expression, clothing, and background completely unchanged. Only realistically transform his hair (and beard if requested) with natural hair texture, lighting, and shadows.",
    ]
      .filter(Boolean)
      .join(", ");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType, data: base64Data } },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"],
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            "AI image generation failed. Please check your GEMINI_API_KEY.",
        },
        { status: response.status }
      );
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find(
      (p: { inlineData?: { mimeType?: string; data?: string } }) =>
        p.inlineData?.data
    );

    if (!imagePart?.inlineData?.data) {
      return NextResponse.json(
        { error: "AI model did not return an edited image. Try another clear front-facing photo." },
        { status: 502 }
      );
    }

    const outMime = imagePart.inlineData.mimeType || "image/png";
    return NextResponse.json({
      resultDataUrl: `data:${outMime};base64,${imagePart.inlineData.data}`,
    });
  } catch (error) {
    console.error("AI Try-On error:", error);
    return NextResponse.json(
      { error: "Failed to process AI hairstyle try-on." },
      { status: 500 }
    );
  }
}
