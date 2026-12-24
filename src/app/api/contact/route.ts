import { NextRequest, NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/validations/schemas";
import { createContactMessage } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form submission" },
        { status: 400 }
      );
    }

    const saved = await createContactMessage({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    return NextResponse.json({ message: saved }, { status: 201 });
  } catch (error) {
    console.error("Contact submission error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
