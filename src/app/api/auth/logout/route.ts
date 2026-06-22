import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST() {
  try {
    await deleteSession();

    return NextResponse.json({
      message: "Logout successful",
    });
  } catch (error) {
    console.error("LOGOUT_ERROR", error);

    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
