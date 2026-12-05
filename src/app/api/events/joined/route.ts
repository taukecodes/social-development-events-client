import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email")?.trim();

    if (!email) {
      return NextResponse.json({ events: [] }, { status: 200 });
    }

    const db = await getDatabase();
    const joins = await db
      .collection("joined_events")
      .find({ userEmail: email })
      .sort({ joinedAt: -1 })
      .toArray();

    const objectIds = joins
      .map((j) => j.eventId)
      .filter((id) => typeof id === "string" && ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    if (objectIds.length === 0) {
      return NextResponse.json({ events: [] }, { status: 200 });
    }

    const events = await db
      .collection("events")
      .find({ _id: { $in: objectIds } })
      .toArray();

    const formattedEvents = events.map((ev) => ({
      ...ev,
      _id: ev._id.toString(),
    }));

    return NextResponse.json({ events: formattedEvents }, { status: 200 });
  } catch (error) {
    console.error("GET /api/events/joined error:", error);
    return NextResponse.json(
      { message: "Failed to load joined events" },
      { status: 500 },
    );
  }
}
