import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category")?.trim();
    const search = searchParams.get("search")?.trim();

    const query: Record<string, unknown> = {};
    if (category && category !== "All") {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const db = await getDatabase();
    const events = await db
      .collection("events")
      .find(query)
      .sort({ createdAt: -1, _id: -1 })
      .toArray();

    const formattedEvents = events.map((ev) => ({
      ...ev,
      _id: ev._id.toString(),
    }));

    return NextResponse.json({ events: formattedEvents }, { status: 200 });
  } catch (error) {
    console.error("GET /api/events error:", error);
    return NextResponse.json(
      { message: "Failed to fetch events" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body?.title || "").trim();
    const category = String(body?.category || "").trim();
    const eventDate = String(body?.eventDate || "").trim();
    const location = String(body?.location || "").trim();
    const thumbnailUrl = String(body?.thumbnailUrl || "").trim();
    const description = String(body?.description || "").trim();
    const organizerEmail = String(
      body?.organizerEmail || body?.createdBy || body?.userEmail || "",
    ).trim();
    const organizerName = String(
      body?.organizerName || body?.createdByName || "",
    ).trim();

    if (!title || !category || !eventDate || !location || !description) {
      return NextResponse.json(
        { message: "Please fill in all required event fields." },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    const newEvent = {
      title,
      category,
      eventDate,
      location,
      thumbnailUrl,
      description,
      organizerEmail,
      organizerName,
      createdAt: new Date().toISOString(),
    };

    const result = await db.collection("events").insertOne(newEvent);

    return NextResponse.json(
      {
        message: "Event created successfully",
        event: { ...newEvent, _id: result.insertedId.toString() },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/events error:", error);
    return NextResponse.json(
      { message: "Failed to create event" },
      { status: 500 },
    );
  }
}
