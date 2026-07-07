import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostById } from "@/lib/data";
import PostEditor from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Edit Post · Admin" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();

  return (
    <div>
      <p className="kicker text-crimson-500">Editing</p>
      <h1 className="mb-8 mt-2 line-clamp-1 font-display text-3xl font-semibold sm:text-4xl">{post.title}</h1>
      <PostEditor post={post} />
    </div>
  );
}
