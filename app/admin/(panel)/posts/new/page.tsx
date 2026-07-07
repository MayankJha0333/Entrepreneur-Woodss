import type { Metadata } from "next";
import PostEditor from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "New Post · Admin" };

export default function NewPostPage() {
  return (
    <div>
      <p className="kicker text-crimson-500">Compose</p>
      <h1 className="mb-8 mt-2 font-display text-3xl font-semibold sm:text-4xl">New story</h1>
      <PostEditor />
    </div>
  );
}
