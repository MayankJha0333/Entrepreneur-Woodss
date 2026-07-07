import { dbConnect } from "./db";
import { Post, Subscriber } from "./models";
import type { AdminStats, CategoryCount, PostDoc, SubscriberDoc } from "./types";

/** Convert mongoose lean docs to plain JSON-safe objects. */
/* eslint-disable @typescript-eslint/no-explicit-any */
function serialize<T = any>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc));
}

export interface HomeData {
  hero: PostDoc | null;
  latest: PostDoc[];
  trending: PostDoc[];
  categories: CategoryCount[];
}

export async function getHomeData(): Promise<HomeData> {
  await dbConnect();
  const [featured, latest, trending, categories] = await Promise.all([
    Post.findOne({ featured: true }).sort({ createdAt: -1 }).select("-content").lean(),
    Post.find().sort({ createdAt: -1 }).limit(13).select("-content").lean(),
    Post.find().sort({ views: -1 }).limit(8).select("-content").lean(),
    Post.aggregate([
      { $unwind: "$categories" },
      { $group: { _id: "$categories", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, name: "$_id", count: 1 } },
    ]),
  ]);
  const hero = (featured || (latest as any[])[0] || null) as { _id: unknown } | null;
  const heroId = hero?._id?.toString();
  return serialize<HomeData>({
    hero,
    latest: (latest as any[]).filter((p) => p._id.toString() !== heroId),
    trending,
    categories,
  });
}

export async function getPostById(
  id: string,
  { incrementView = false }: { incrementView?: boolean } = {}
): Promise<PostDoc | null> {
  await dbConnect();
  try {
    const post = incrementView
      ? await Post.findByIdAndUpdate(id, { $inc: { views: 1 } }, { returnDocument: "after" }).lean()
      : await Post.findById(id).lean();
    return post ? serialize<PostDoc>(post) : null;
  } catch {
    return null;
  }
}

export async function getRelatedPosts(post: PostDoc, limit = 4): Promise<PostDoc[]> {
  await dbConnect();
  const related = await Post.find({
    _id: { $ne: post._id },
    categories: { $in: post.categories || [] },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("-content")
    .lean();
  return serialize<PostDoc[]>(related);
}

export async function getPostsByCategory(
  category: string,
  page = 1,
  limit = 12
): Promise<{ posts: PostDoc[]; total: number; totalPages: number }> {
  await dbConnect();
  const filter = { categories: category };
  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-content")
      .lean(),
    Post.countDocuments(filter),
  ]);
  return serialize({ posts, total, totalPages: Math.ceil(total / limit) });
}

export async function getAllCategories(): Promise<CategoryCount[]> {
  await dbConnect();
  const categories = await Post.aggregate([
    { $unwind: "$categories" },
    { $group: { _id: "$categories", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, name: "$_id", count: 1 } },
  ]);
  return serialize<CategoryCount[]>(categories);
}

export async function getAdminStats(): Promise<AdminStats> {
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
      Post.find().sort({ createdAt: -1 }).limit(6).select("title createdAt views src categories").lean(),
    ]);
  return serialize<AdminStats>({
    totalPosts,
    subscribers,
    totalViews: viewAgg[0]?.views || 0,
    byCategory: byCategory.map((c: any) => ({ name: c._id, count: c.count, views: c.views })),
    bySource: bySource.map((s: any) => ({ name: s._id || "EW", count: s.count })),
    topPosts,
    recentPosts,
  });
}

export async function getSubscribers(): Promise<SubscriberDoc[]> {
  await dbConnect();
  return serialize<SubscriberDoc[]>(await Subscriber.find().sort({ createdAt: -1 }).lean());
}

export async function getSiteStats(): Promise<{ posts: number; views: number; categories: number }> {
  await dbConnect();
  const [posts, viewAgg, cats] = await Promise.all([
    Post.countDocuments(),
    Post.aggregate([{ $group: { _id: null, views: { $sum: "$views" } } }]),
    Post.distinct("categories"),
  ]);
  return { posts, views: viewAgg[0]?.views || 0, categories: cats.length };
}
