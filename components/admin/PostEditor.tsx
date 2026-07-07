"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PostDoc } from "@/lib/types";

gsap.registerPlugin(useGSAP);

const SUGGESTED = ["Funding", "Startups", "AI", "Fintech", "E-Commerce", "Technology", "Business", "Ecosystem", "Climate"];

export default function PostEditor({ post = null }: { post?: PostDoc | null }) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const [title, setTitle] = useState(post?.title || "");
  const [snippet, setSnippet] = useState(post?.contentSnippet || "");
  const [thumbnail, setThumbnail] = useState(post?.thumbnail || "");
  const [categories, setCategories] = useState<string[]>(post?.categories || []);
  const [catInput, setCatInput] = useState("");
  const [featured, setFeatured] = useState(!!post?.featured);
  const [htmlMode, setHtmlMode] = useState(false);
  const [html, setHtml] = useState(post?.content || "");
  const [state, setState] = useState<{ status: string; message: string }>({ status: "idle", message: "" });

  useGSAP(
    () => {
      gsap.from(".editor-block", { opacity: 0, y: 24, stagger: 0.07, duration: 0.6, ease: "power3.out" });
    },
    { scope: rootRef }
  );

  const exec = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    setHtml(editorRef.current?.innerHTML || "");
  };

  const addCategory = (name?: string) => {
    const c = (name || catInput).trim();
    if (c && !categories.includes(c)) setCategories([...categories, c]);
    setCatInput("");
  };

  const save = async () => {
    if (!title.trim()) {
      setState({ status: "error", message: "A title is required." });
      return;
    }
    setState({ status: "saving", message: "" });
    const body = {
      title: title.trim(),
      contentSnippet: snippet.trim(),
      thumbnail: thumbnail.trim(),
      categories,
      featured,
      content: htmlMode ? html : editorRef.current?.innerHTML || html,
    };
    try {
      const res = await fetch(post ? `/api/posts/${post._id}` : "/api/posts", {
        method: post ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed.");
      setState({ status: "success", message: data.message });
      setTimeout(() => router.push("/admin/posts"), 700);
    } catch (e) {
      setState({ status: "error", message: e instanceof Error ? e.message : "Save failed." });
    }
  };

  const toolbarBtn =
    "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-semibold text-ink-950/70 transition hover:bg-sand";

  return (
    <div ref={rootRef} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-5">
        <div className="editor-block">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Story headline…"
            className="w-full rounded-2xl border border-ink-950/10 bg-white px-5 py-4 font-display text-2xl font-semibold shadow-card outline-none transition placeholder:text-ink-950/25 focus:border-crimson-500"
          />
        </div>

        <div className="editor-block">
          <textarea
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            rows={2}
            placeholder="One-paragraph summary shown on cards and in search…"
            className="w-full resize-none rounded-2xl border border-ink-950/10 bg-white px-5 py-4 text-sm shadow-card outline-none transition placeholder:text-ink-950/30 focus:border-crimson-500"
          />
        </div>

        <div className="editor-block overflow-hidden rounded-2xl border border-ink-950/10 bg-white shadow-card">
          <div className="flex flex-wrap items-center gap-1 border-b border-ink-950/8 bg-sand/40 px-3 py-2">
            <button onClick={() => exec("formatBlock", "<h2>")} className={toolbarBtn} title="Heading">
              H2
            </button>
            <button onClick={() => exec("formatBlock", "<h3>")} className={toolbarBtn} title="Subheading">
              H3
            </button>
            <button onClick={() => exec("bold")} className={`${toolbarBtn} font-bold`} title="Bold">
              B
            </button>
            <button onClick={() => exec("italic")} className={`${toolbarBtn} italic`} title="Italic">
              I
            </button>
            <button onClick={() => exec("formatBlock", "<blockquote>")} className={toolbarBtn} title="Quote">
              ❝
            </button>
            <button onClick={() => exec("insertUnorderedList")} className={toolbarBtn} title="Bullet list">
              ••
            </button>
            <button onClick={() => exec("formatBlock", "<p>")} className={toolbarBtn} title="Paragraph">
              ¶
            </button>
            <button
              onClick={() => {
                const url = prompt("Image URL");
                if (url) exec("insertImage", url);
              }}
              className={toolbarBtn}
              title="Insert image"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <rect x="3.5" y="5" width="17" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="9" cy="10" r="1.6" fill="currentColor" />
                <path d="M4.5 17L9.5 12.5L13 15.5L16 13L19.5 16.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-950/40">
                {htmlMode ? "HTML" : "Visual"}
              </span>
              <button
                onClick={() => {
                  if (!htmlMode) setHtml(editorRef.current?.innerHTML || html);
                  setHtmlMode(!htmlMode);
                }}
                className={`relative h-6 w-11 rounded-full transition ${htmlMode ? "bg-crimson-500" : "bg-ink-950/15"}`}
                title="Toggle HTML mode"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${htmlMode ? "left-[22px]" : "left-0.5"}`}
                />
              </button>
            </div>
          </div>

          {htmlMode ? (
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              rows={18}
              className="w-full resize-y bg-ink-950 p-5 font-mono text-[13px] leading-relaxed text-gold-400 outline-none"
              placeholder="<p>Write raw HTML…</p>"
            />
          ) : (
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={() => setHtml(editorRef.current?.innerHTML || "")}
              className="article-body min-h-[340px] px-5 py-4 outline-none [&_h2]:mt-4 [&_p]:my-3"
              dangerouslySetInnerHTML={{ __html: post?.content || "" }}
            />
          )}
        </div>
      </div>

      <div className="space-y-5">
        <div className="editor-block rounded-2xl border border-ink-950/10 bg-white p-5 shadow-card">
          <h3 className="font-display text-lg font-semibold">{post ? "Update" : "Publish"}</h3>
          <label className="mt-4 flex cursor-pointer items-center justify-between text-sm font-medium">
            Featured story
            <button
              onClick={() => setFeatured(!featured)}
              className={`relative h-6 w-11 rounded-full transition ${featured ? "bg-gold-500" : "bg-ink-950/15"}`}
              type="button"
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${featured ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </label>
          <button
            onClick={save}
            disabled={state.status === "saving"}
            className="mt-5 w-full rounded-xl bg-ink-950 py-3 font-semibold text-paper transition hover:bg-crimson-700 disabled:opacity-60"
          >
            {state.status === "saving" ? "Saving…" : post ? "Save changes" : "Publish post"}
          </button>
          {state.message && (
            <p className={`mt-3 text-sm font-medium ${state.status === "error" ? "text-ember" : "text-crimson-500"}`}>
              {state.message}
            </p>
          )}
        </div>

        <div className="editor-block rounded-2xl border border-ink-950/10 bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold">Cover image</h3>
          <input
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="https://images.unsplash.com/…"
            className="mt-3 w-full rounded-xl border border-ink-950/12 px-3.5 py-2.5 text-xs outline-none transition focus:border-crimson-500"
          />
          <div className="relative mt-3 aspect-video overflow-hidden rounded-xl bg-sand">
            {thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumbnail} alt="Cover preview" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-xs text-ink-950/40">Preview</div>
            )}
          </div>
        </div>

        <div className="editor-block rounded-2xl border border-ink-950/10 bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold">Topics</h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <span key={c} className="flex items-center gap-1.5 rounded-full bg-crimson-500/12 px-3 py-1 text-xs font-semibold text-crimson-700">
                {c}
                <button onClick={() => setCategories(categories.filter((x) => x !== c))} className="text-crimson-700/60 hover:text-ink-950">
                  ✕
                </button>
              </span>
            ))}
          </div>
          <input
            value={catInput}
            onChange={(e) => setCatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCategory();
              }
            }}
            placeholder="Type & press Enter"
            className="mt-3 w-full rounded-xl border border-ink-950/12 px-3.5 py-2.5 text-xs outline-none transition focus:border-crimson-500"
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {SUGGESTED.filter((s) => !categories.includes(s)).map((s) => (
              <button
                key={s}
                onClick={() => addCategory(s)}
                className="rounded-full border border-ink-950/12 px-2.5 py-1 text-[11px] font-medium text-ink-950/60 transition hover:border-crimson-500 hover:text-crimson-700"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
