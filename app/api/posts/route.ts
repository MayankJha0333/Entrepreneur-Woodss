import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Post } from "@/lib/models";
import { getAuthUser } from "@/lib/auth";

/**
 * GET /api/posts?page=1&limit=10&category=Funding&q=term&sort=latest|trending
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const sp = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const limit = Math.min(50, parseInt(sp.get("limit") || "12", 10));
    const category = sp.get("category");
    const q = sp.get("q");
    const sort: Record<string, 1 | -1> =
      sp.get("sort") === "trending" ? { views: -1 } : { createdAt: -1 };

    const filter: Record<string, unknown> = {};
    if (category) filter.categories = category;
    if (q) {
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: re }, { contentSnippet: re }, { categories: re }];
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-content")
        .lean(),
      Post.countDocuments(filter),
    ]);

    return NextResponse.json({
      posts,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** POST /api/posts — create a post (admin only). */
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { title, content, contentSnippet, thumbnail, categories, featured } = body;
    if (!title) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }
    await dbConnect();
    const post = await Post.create({
      uid: user._id.toString(),
      creator: user.name,
      title,
      content: content || "",
      contentSnippet: contentSnippet || "",
      thumbnail: thumbnail || "",
      categories: categories || [],
      featured: !!featured,
      views: 0,
      isoDate: new Date().toISOString(),
      src: "EW",
    });
    return NextResponse.json({ message: "Post created successfully", post });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
