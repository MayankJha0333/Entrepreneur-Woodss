import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { Post } from "@/lib/models";

/** GET /api/categories — unique categories with post counts, most used first. */
export async function GET() {
  try {
    await dbConnect();
    const categories = await Post.aggregate([
      { $unwind: "$categories" },
      { $group: { _id: "$categories", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
    ]);
    return NextResponse.json(categories);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
