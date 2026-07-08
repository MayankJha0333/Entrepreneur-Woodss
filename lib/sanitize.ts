import sanitizeHtml from "sanitize-html";

/**
 * Allow-list tuned to what actually reaches the DB: admin-authored editor HTML
 * and RSS-imported article bodies (see app/api/rss cleanContent — scripts,
 * iframes and forms are already stripped at ingest, but div wrappers, images
 * with srcset, tables, definition lists etc. are kept). Anything not listed
 * here — <script>, event handlers, javascript: URLs, embeds — is dropped.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "div", "section", "a", "ul", "ol", "li", "dl", "dt", "dd",
    "blockquote", "strong", "em", "b", "i", "u", "s", "del", "ins",
    "sub", "sup", "mark", "small", "cite", "q", "abbr", "time",
    "code", "pre", "br", "hr", "span", "figure", "figcaption",
    "img", "picture", "source",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "srcset", "sizes", "alt", "title", "width", "height", "loading"],
    source: ["srcset", "sizes", "type", "media"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan", "scope"],
    span: ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
  },
};

/** Strip scripts and unsafe markup from stored/imported HTML before rendering. */
export function cleanHtml(html: string): string {
  return sanitizeHtml(html || "", OPTIONS);
}
