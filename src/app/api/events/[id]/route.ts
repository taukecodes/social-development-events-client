import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid event ID" },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    const event = await db
      .collection("events")
      .findOne({ _id: new ObjectId(id) });

    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(
      { event: { ...event, _id: event._id.toString() } },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/events/[id] error:", error);
    return NextResponse.json(
      { message: "Failed to load event" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid event ID" },
        { status: 400 },
      );
    }

    const body = await req.json();
    const { title, category, eventDate, location, thumbnailUrl, description } =
      body;

    const db = await getDatabase();
    const updatedFields: Record<string, unknown> = {};
    if (title !== undefined) updatedFields.title = String(title).trim();
    if (category !== undefined)
      updatedFields.category = String(category).trim();
    if (eventDate !== undefined)
      updatedFields.eventDate = String(eventDate).trim();
    if (location !== undefined)
      updatedFields.location = String(location).trim();
    if (thumbnailUrl !== undefined)
      updatedFields.thumbnailUrl = String(thumbnailUrl).trim();
    if (description !== undefined)
      updatedFields.description = String(description).trim();

    await db
      .collection("events")
      .updateOne({ _id: new ObjectId(id) }, { $set: updatedFields });

    const updated = await db
      .collection("events")
      .findOne({ _id: new ObjectId(id) });

    return NextResponse.json(
      {
        message: "Event updated successfully",
        event: updated ? { ...updated, _id: updated._id.toString() } : null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("PUT /api/events/[id] error:", error);
    return NextResponse.json(
      { message: "Failed to update event" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid event ID" },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    await db.collection("events").deleteOne({ _id: new ObjectId(id) });
    await db.collection("joined_events").deleteMany({ eventId: id });

    return NextResponse.json(
      { message: "Event deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/events/[id] error:", error);
    return NextResponse.json(
      { message: "Failed to delete event" },
      { status: 500 },
    );
  }
}
