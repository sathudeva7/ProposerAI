/**
 * Strip stray HTML tags from model-generated Markdown without harming the Markdown.
 *
 * The proposal agents occasionally emit raw HTML (most often `<br>` inside table
 * cells). The editor parses Markdown with HTML disabled, so those tags would show
 * as literal text. This removes them while keeping tables, links, and prose intact.
 */

// Real HTML tag names we strip. Whitelisting names (vs. a blunt `<[^>]+>`) protects
// Markdown autolinks like <https://site.com> and prose like "a < b".
const TAG_NAMES =
  "br|p|div|span|b|i|strong|em|u|s|small|sub|sup|ul|ol|li|table|thead|tbody|tfoot|tr|td|th|hr|h[1-6]|a|img|code|pre|blockquote|figure|figcaption|font|center";

// A real HTML tag has the name immediately after `<` or `</` (no space). Requiring
// that is what keeps prose like "a < b" and "x > 3" from being matched as tags.

// Tags that imply a line/segment break -> become an inline separator (never a
// newline, which would break a Markdown table row).
const BREAK_TAGS = new RegExp(`\\s*<\\/?(?:br|p|li|div|tr)\\b[^>]*>\\s*`, "gi");

// Any remaining whitelisted HTML tag -> removed.
const HTML_TAG = new RegExp(`<\\/?(?:${TAG_NAMES})\\b[^>]*>`, "gi");

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
};

export function sanitizeMarkdown(md: string): string {
  if (!md) return md;

  let out = md
    // 1. Break/block tags -> inline separator (keeps table rows on one line).
    .replace(BREAK_TAGS, " · ")
    // 2. Strip any remaining whitelisted HTML tags.
    .replace(HTML_TAG, "")
    // 3. Decode the few entities models tend to emit.
    .replace(/&[a-z#0-9]+;/gi, (m) => ENTITIES[m.toLowerCase()] ?? m);

  // Tidy: drop separators left dangling at a cell edge, collapse repeats/spaces.
  out = out
    .replace(/·\s*(·\s*)+/g, "· ") // collapse repeated separators
    .replace(/\|\s*·\s*/g, "| ") // separator right after a cell boundary
    .replace(/\s*·\s*\|/g, " |") // separator right before a cell boundary
    .replace(/[ \t]{2,}/g, " "); // collapse runs of spaces

  return out;
}
