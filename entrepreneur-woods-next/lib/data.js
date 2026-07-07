import { dbConnect } from "./db";
import { Post } from "./models";

/** Convert mongoose lean docs to plain JSON-safe objects. */
function serialize(doc) {
  return JSON.parse(JSON.stringify(doc));
}

export async function getHomeData() {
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
  const hero = featured || latest[0] || null;
  const heroId = hero?._id?.toString();
  return serialize({
    hero,
    latest: latest.filter((p) => p._id.toString() !== heroId),
    trending,
    categories,
  });
}

export async function getPostById(id, { incrementView = false } = {}) {
  await dbConnect();
  try {
    const post = incrementView
      ? await Post.findByIdAndUpdate(id, { $inc: { views: 1 } }, { returnDocument: "after" }).lean()
      : await Post.findById(id).lean();
    return post ? serialize(post) : null;
  } catch {
    return null;
  }
}

export async function getRelatedPosts(post, limit = 4) {
  await dbConnect();
  const related = await Post.find({
    _id: { $ne: post._id },
    categories: { $in: post.categories || [] },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("-content")
    .lean();
  return serialize(related);
}

export async function getPostsByCategory(category, page = 1, limit = 12) {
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

export async function getAllCategories() {
  await dbConnect();
  const categories = await Post.aggregate([
    { $unwind: "$categories" },
    { $group: { _id: "$categories", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, name: "$_id", count: 1 } },
  ]);
  return serialize(categories);
}

export async function getAdminStats() {
  await dbConnect();
  const { Subscriber } = await import("./models");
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
  return serialize({
    totalPosts,
    subscribers,
    totalViews: viewAgg[0]?.views || 0,
    byCategory: byCategory.map((c) => ({ name: c._id, count: c.count, views: c.views })),
    bySource: bySource.map((s) => ({ name: s._id || "EW", count: s.count })),
    topPosts,
    recentPosts,
  });
}

export async function getSubscribers() {
  await dbConnect();
  const { Subscriber } = await import("./models");
  return serialize(await Subscriber.find().sort({ createdAt: -1 }).lean());
}

export async function getSiteStats() {
  await dbConnect();
  const [posts, viewAgg, cats] = await Promise.all([
    Post.countDocuments(),
    Post.aggregate([{ $group: { _id: null, views: { $sum: "$views" } } }]),
    Post.distinct("categories"),
  ]);
  return { posts, views: viewAgg[0]?.views || 0, categories: cats.length };
}
