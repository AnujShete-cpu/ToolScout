import { Tool } from '../types';

/**
 * A category or tag gets its own entry only when MORE than 5 tools use it.
 * Everything smaller is grouped under "Other". Change this one number to tune it.
 * As tools are added, a group that grows past the limit becomes its own category automatically.
 */
export const MIN_TOOLS_FOR_OWN_GROUP = 6;

export const OTHER_CATEGORY = 'other';

export interface CategoryMeta {
  label: string;
  icon: string;
  desc: string;
}

/** Display info for every category value used in the data. Unknown values fall back to a generic entry. */
export const CATEGORY_META: Record<string, CategoryMeta> = {
  video: { label: 'Video', icon: '🎬', desc: 'Generate and edit video content' },
  image: { label: 'Image', icon: '🖼️', desc: 'Edit and generate visuals' },
  writing: { label: 'Writing', icon: '✍️', desc: 'Copy, blogs, and marketing content' },
  audio: { label: 'Audio', icon: '🎙️', desc: 'Voice synthesis, music and sound' },
  coding: { label: 'Coding', icon: '💻', desc: 'Build apps and websites' },
  generation: { label: 'Design & Generation', icon: '🎨', desc: 'Logos, brand identity and creative generation' },
  productivity: { label: 'Productivity', icon: '⚡', desc: 'Workflows, notes and everyday tasks' },
  marketing: { label: 'Marketing', icon: '📈', desc: 'Product photos, ads, SEO and social' },
  agent: { label: 'AI Agent', icon: '🤖', desc: 'Agents that complete tasks for you' },
  chatbot: { label: 'Chatbot', icon: '💬', desc: 'General AI assistants and chat' },
  data: { label: 'Data & Analytics', icon: '📊', desc: 'Analyse and visualise data' },
  document: { label: 'Document & PDF', icon: '📄', desc: 'Work with documents and PDFs' },
  education: { label: 'Education', icon: '🎓', desc: 'Learning and study help' },
  finance: { label: 'Finance', icon: '💰', desc: 'Planning, accounting and finance' },
  health: { label: 'Health', icon: '🏥', desc: 'Health and wellness' },
  hr: { label: 'HR & Recruiting', icon: '👥', desc: 'Hiring and people operations' },
  meeting: { label: 'Meeting Assistant', icon: '📅', desc: 'Notes, transcripts and scheduling' },
  presentation: { label: 'Presentations & Slides', icon: '📽️', desc: 'Make decks and slides' },
  support: { label: 'Customer Support', icon: '🎧', desc: 'Helpdesk and support automation' },
  infrastructure: { label: 'Infrastructure & APIs', icon: '🏗️', desc: 'Models, APIs and developer infrastructure' },
  'no-code': { label: 'No-Code Builders', icon: '🧩', desc: 'Build without writing code' },
  avatar: { label: 'Avatars & Virtuals', icon: '👤', desc: 'AI avatars and virtual humans' },
  browser: { label: 'Browser AI', icon: '🌐', desc: 'AI that works inside your browser' },
  [OTHER_CATEGORY]: { label: 'Other', icon: '📦', desc: 'Smaller groups of tools that do not yet have their own category' },
};

export const getCategoryMeta = (value: string): CategoryMeta =>
  CATEGORY_META[value] || { label: value.charAt(0).toUpperCase() + value.slice(1), icon: '📦', desc: '' };

/**
 * Re-assigns each tool's category so only categories with enough tools stand alone.
 * The original category is kept in baseCat/baseCatLabel.
 */
export const groupCategories = (tools: Tool[]): Tool[] => {
  const counts = new Map<string, number>();
  tools.forEach(t => {
    const base = t.baseCat || t.cat;
    counts.set(base, (counts.get(base) || 0) + 1);
  });

  return tools.map(t => {
    const base = t.baseCat || t.cat;
    const baseLabel = t.baseCatLabel || t.catLabel;
    if ((counts.get(base) || 0) >= MIN_TOOLS_FOR_OWN_GROUP) {
      return { ...t, cat: base, catLabel: getCategoryMeta(base).label, baseCat: base, baseCatLabel: baseLabel };
    }
    return { ...t, cat: OTHER_CATEGORY, catLabel: 'Other', baseCat: base, baseCatLabel: baseLabel };
  });
};

export interface CategorySummary {
  value: string;
  label: string;
  icon: string;
  desc: string;
  count: number;
}

/** Categories in use, largest first, with "Other" always last. */
export const getCategorySummaries = (tools: Tool[]): CategorySummary[] => {
  const counts = new Map<string, number>();
  tools.forEach(t => counts.set(t.cat, (counts.get(t.cat) || 0) + 1));
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count, ...getCategoryMeta(value) }))
    .sort((a, b) => {
      if (a.value === OTHER_CATEGORY) return 1;
      if (b.value === OTHER_CATEGORY) return -1;
      return b.count - a.count || a.label.localeCompare(b.label);
    });
};

export interface TagSummary {
  tag: string;
  count: number;
}

const normalizeTag = (tag: string) => tag.trim().toLowerCase();

/** How many tools use each tag. */
export const getTagCounts = (tools: Tool[]): Map<string, number> => {
  const counts = new Map<string, number>();
  tools.forEach(t => {
    new Set(t.tags.map(normalizeTag)).forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1));
  });
  return counts;
};

/** Tags used by enough tools to get their own filter chip, most-used first. */
export const getMainTags = (tools: Tool[]): TagSummary[] =>
  Array.from(getTagCounts(tools).entries())
    .filter(([, count]) => count >= MIN_TOOLS_FOR_OWN_GROUP)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

/** True when a tag is used by enough tools to have its own filter chip. */
export const isMainTag = (tag: string, tools: Tool[]): boolean =>
  (getTagCounts(tools).get(normalizeTag(tag)) || 0) >= MIN_TOOLS_FOR_OWN_GROUP;

export const toolHasTag = (tool: Tool, tag: string): boolean =>
  tool.tags.some(t => normalizeTag(t) === normalizeTag(tag));

/**
 * Old links such as /browse?cat=hr point at a category that may now be grouped into Other.
 * Returns the category value that currently holds those tools.
 */
export const resolveCategory = (tools: Tool[], value: string): string => {
  if (!value || value === 'all') return 'all';
  if (tools.some(t => t.cat === value)) return value;
  const folded = tools.find(t => t.baseCat === value);
  return folded ? folded.cat : value;
};
