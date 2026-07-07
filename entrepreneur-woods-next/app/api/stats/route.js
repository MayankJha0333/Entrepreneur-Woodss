import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { Post, Subscriber } from "@/lib/models";
import { getAuthUser } from "@/lib/auth";

/** GET /api/stats — admin dashboard metrics. */
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await dbConnect();

    const [totalPosts, subscribers, viewAgg, byCategory, bySource, topPosts, recentPosts] =
      await Promise.all([
        Post.countDocuments(),
        Subscriber.countDocuments(),
        Post.aggregate([{ $group: { _id: null, views: { $sum: "$views" } } }]),
        Post.aggregate([
          { $unwind: "$categories" },
          { $group: { _id: "$categories", count: { $sum: 1 }, views: { $sum: "$views" } } },
          { $sort: { count: -1 } },
          { $limit: 8 },
        ]),
        Post.aggregate([{ $group: { _id: "$src", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
        Post.find().sort({ views: -1 }).limit(5).select("title views categories thumbnail").lean(),
        Post.find().sort({ createdAt: -1 }).limit(5).select("title createdAt views src").lean(),
      ]);

    return NextResponse.json({
      totalPosts,
      subscribers,
      totalViews: viewAgg[0]?.views || 0,
      byCategory: byCategory.map((c) => ({ name: c._id, count: c.count, views: c.views })),
      bySource: bySource.map((s) => ({ name: s._id || "EW", count: s.count })),
      topPosts,
      recentPosts,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
