import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email")?.trim();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    const profile = await db.collection("user_profiles").findOne({ email });

    return NextResponse.json(
      {
        profile: {
          email,
          name: profile?.name || "",
          address: profile?.address || "",
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { message: "Failed to load profile" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const email = body?.email ? String(body.email).trim() : "";
    const name =
      body?.name !== undefined ? String(body.name).trim() : undefined;
    const address =
      body?.address !== undefined ? String(body.address).trim() : undefined;

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 },
      );
    }

    const updateDoc: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (name !== undefined) updateDoc.name = name;
    if (address !== undefined) updateDoc.address = address;

    const db = await getDatabase();
    await db.collection("user_profiles").updateOne(
      { email },
      {
        $set: updateDoc,
        $setOnInsert: { email, createdAt: new Date().toISOString() },
      },
      { upsert: true },
    );

    // ইমেইল অপরিবর্তিত রেখে শুধু নাম আপডেট করা হচ্ছে
    if (name !== undefined) {
      await db.collection("user").updateOne({ email }, { $set: { name } });
    }

    return NextResponse.json(
      {
        message: "Profile updated successfully",
        profile: {
          email,
          name: name ?? "",
          address: address ?? "",
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { message: "Failed to update profile" },
      { status: 500 },
    );
  }
}
