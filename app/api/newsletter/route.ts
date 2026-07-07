import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Subscriber } from "@/lib/models";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!email || !re.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }
    await dbConnect();
    const existing = await Subscriber.findOne({ email: String(email).toLowerCase() });
    if (existing) {
      return NextResponse.json({ message: "You're already subscribed!" });
    }
    await Subscriber.create({ email });
    return NextResponse.json({ message: "Welcome aboard! You're subscribed." });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** Admin: list subscribers. */
export async function GET(request: NextRequest) {
  const user = await getAuthUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const subscribers = await Subscriber.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(subscribers);
}
