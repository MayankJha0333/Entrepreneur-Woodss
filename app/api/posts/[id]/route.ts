import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Post } from "@/lib/models";
import { getAuthUser } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    await dbConnect();
    const incView = request.nextUrl.searchParams.get("view") === "1";
    const post = incView
      ? await Post.findByIdAndUpdate(id, { $inc: { views: 1 } }, { returnDocument: "after" }).lean()
      : await Post.findById(id).lean();
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json(post);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    await dbConnect();
    const allowed = ["title", "content", "contentSnippet", "thumbnail", "categories", "featured"] as const;
    const update: Record<string, unknown> = {};
    for (const k of allowed) if (k in body) update[k] = body[k];
    const post = await Post.findByIdAndUpdate(id, update, { returnDocument: "after" }).lean();
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ message: "Post updated successfully", post });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    await dbConnect();
    const post = await Post.findByIdAndDelete(id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
