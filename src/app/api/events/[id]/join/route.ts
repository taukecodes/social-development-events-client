import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const userEmail = body?.userEmail || body?.email;

    if (!userEmail) {
      return NextResponse.json(
        { message: "User email is required to join an event." },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    const existing = await db.collection("joined_events").findOne({
      eventId: id,
      userEmail: String(userEmail).trim(),
    });

    if (existing) {
      return NextResponse.json(
        { message: "You have already joined this event." },
        { status: 200 },
      );
    }

    await db.collection("joined_events").insertOne({
      eventId: id,
      userEmail: String(userEmail).trim(),
      userName: body?.userName ? String(body.userName).trim() : "",
      joinedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      { message: "Joined event successfully!" },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/events/[id]/join error:", error);
    return NextResponse.json(
      { message: "Failed to join event" },
      { status: 500 },
    );
  }
}
