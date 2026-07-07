import { NextResponse } from "next/server";
import Parser from "rss-parser";
import * as cheerio from "cheerio";
import { dbConnect } from "@/lib/db";
import { Post } from "@/lib/models";
import { getAuthUser } from "@/lib/auth";
import { DEFAULT_FEEDS } from "@/lib/feeds";

export const maxDuration = 300;

const OG_LOOKUP_LIMIT = 20; // max article-page lookups per feed
const OG_BATCH = 6;
const OG_TIMEOUT = 6000;

/** Strip anchors (keep their text), unwrap scripts/iframes, return clean HTML + first image. */
function cleanContent(html) {
  const $ = cheerio.load(html || "");
  $("script, style, iframe, form").remove();
  $("a").each((_, el) => {
    $(el).replaceWith($(el).text());
  });
  const thumbnail = $("img").first().attr("src") || "";
  return { html: $("body").html() || "", thumbnail };
}

/** Cover image from feed metadata: media:content / media:thumbnail / enclosure. */
function feedThumbnail(item) {
  const media = [].concat(item.mediaContent || []);
  for (const m of media) {
    const url = m?.$?.url;
    if (url && m?.$?.medium !== "video") return url;
  }
  const thumb = [].concat(item.mediaThumbnail || [])[0];
  if (thumb?.$?.url) return thumb.$.url;
  if (item.enclosure?.url && (item.enclosure.type || "").startsWith("image")) return item.enclosure.url;
  return "";
}

/** Many feeds ship no image at all — pull og:image / og:description from the article page. */
async function fetchOgMeta(link) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OG_TIMEOUT);
    const res = await fetch(link, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; EntrepreneurWoods/1.0)" },
    });
    clearTimeout(timer);
    if (!res.ok) return {};
    const html = (await res.text()).slice(0, 300000);
    const $ = cheerio.load(html);
    const pick = (...sels) => {
      for (const s of sels) {
        const v = $(s).attr("content");
        if (v) return v;
      }
      return "";
    };
    return {
      image: pick('meta[property="og:image"]', 'meta[name="og:image"]', 'meta[name="twitter:image"]'),
      description: pick('meta[property="og:description"]', 'meta[name="description"]'),
    };
  } catch {
    return {};
  }
}

/**
 * POST /api/rss — import fresh posts from startup-news RSS feeds (admin only).
 * Body (optional): { feeds: [{ url, src }] }
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let feeds = DEFAULT_FEEDS;
    try {
      const body = await request.json();
      if (Array.isArray(body?.feeds) && body.feeds.length) feeds = body.feeds;
    } catch {
      /* no body — use defaults */
    }

    await dbConnect();
    const existingTitles = new Set((await Post.find().select("title").lean()).map((p) => p.title));

    const parser = new Parser({
      timeout: 20000,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; EntrepreneurWoods/1.0)" },
      customFields: {
        item: [
          ["media:content", "mediaContent", { keepArray: true }],
          ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
        ],
      },
    });

    const results = [];
    let imported = 0;

    for (const feed of feeds) {
      let parsed;
      try {
        parsed = await parser.parseURL(feed.url);
      } catch (e) {
        results.push({ feed: feed.url, src: feed.src, error: `Could not fetch feed: ${e.message}` });
        continue;
      }

      // Prepare fresh items with whatever the feed itself provides
      const fresh = [];
      for (const item of parsed.items || []) {
        if (!item.title || existingTitles.has(item.title)) continue;
        existingTitles.add(item.title); // also dedupes across feeds in this run
        const rawContent = item["content:encoded"] || item.content || item.summary || "";
        const { html, thumbnail: inlineThumb } = cleanContent(rawContent);
        fresh.push({
          item,
          html,
          thumbnail: inlineThumb || feedThumbnail(item),
          snippet: (item["content:encodedSnippet"] || item.contentSnippet || "").slice(0, 400),
        });
      }

      // For image-less items, look up og:image on the article page (batched)
      const needsOg = fresh.filter((f) => !f.thumbnail && f.item.link).slice(0, OG_LOOKUP_LIMIT);
      for (let i = 0; i < needsOg.length; i += OG_BATCH) {
        const batch = needsOg.slice(i, i + OG_BATCH);
        const metas = await Promise.all(batch.map((f) => fetchOgMeta(f.item.link)));
        metas.forEach((meta, j) => {
          if (meta.image) batch[j].thumbnail = meta.image;
          if (!batch[j].snippet && meta.description) batch[j].snippet = meta.description.slice(0, 400);
        });
      }

      let added = 0;
      for (const f of fresh) {
        if (!f.thumbnail) continue; // still no usable cover — skip
        await Post.create({
          uid: user._id.toString(),
          creator: f.item.creator || f.item.author || feed.src,
          title: f.item.title,
          content: f.html,
          contentSnippet: f.snippet,
          thumbnail: f.thumbnail,
          categories: (f.item.categories || [])
            .map((c) => (typeof c === "string" ? c : c._))
            .filter(Boolean)
            .slice(0, 6),
          views: 0,
          isoDate: f.item.isoDate || new Date().toISOString(),
          src: feed.src || parsed.title || "RSS",
        });
        added++;
        imported++;
      }
      results.push({ feed: feed.url, src: feed.src, found: parsed.items?.length || 0, added });
    }

    return NextResponse.json({
      imported,
      message:
        imported === 0
          ? "No new posts today — everything is up to date."
          : `${imported} new posts imported successfully.`,
      results,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
