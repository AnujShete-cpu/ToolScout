/** "Adobe Podcast" -> "adobe-podcast", "Play.ht" -> "play-ht". Must match scripts/capture-previews.mjs. */
export const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Where a tool's website preview screenshot is expected to live. */
export const previewPath = (name: string): string => `/images/tools/${slugify(name)}.jpg`;
