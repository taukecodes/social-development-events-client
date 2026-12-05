import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const userEmail =
      searchParams.get("email") || body?.userEmail || body?.email;

    if (!userEmail) {
      return NextResponse.json(
        { message: "User email is required." },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    await db.collection("joined_events").deleteOne({
      eventId: id,
      userEmail: String(userEmail).trim(),
    });

    return NextResponse.json(
      { message: "Cancelled event participation." },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/events/[id]/leave error:", error);
    return NextResponse.json(
      { message: "Failed to cancel join" },
      { status: 500 },
    );
  }
}
