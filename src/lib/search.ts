import { Tool } from '../types';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'for', 'to', 'of', 'and', 'or', 'in', 'on', 'with', 'my', 'me', 'i', 'is', 'it',
  'that', 'this', 'tool', 'tools', 'ai', 'best', 'free', 'app', 'apps', 'make', 'create', 'using', 'use',
]);

/** Lower-case, drop punctuation, trim a simple plural so "videos" matches "video". */
const stem = (word: string): string => {
  const w = word.toLowerCase().replace(/[^a-z0-9+#.-]/g, '');
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
};

export const tokenize = (query: string): string[] => {
  const all = query.split(/\s+/).map(stem).filter(Boolean);
  const meaningful = all.filter(w => !STOP_WORDS.has(w));
  // If every word was a stop word ("free ai tools"), keep them rather than match nothing.
  return meaningful.length > 0 ? meaningful : all;
};

const words = (text: string): string[] => text.split(/[\s,/&]+/).map(stem).filter(Boolean);

/**
 * Score how well one tool matches one search word.
 * 0 means no match. Higher means a stronger match.
 */
const scoreWord = (tool: Tool, word: string): number => {
  const name = tool.name.toLowerCase();
  const nameWords = words(tool.name);
  let best = 0;

  if (name === word) best = Math.max(best, 100);
  else if (nameWords.includes(word)) best = Math.max(best, 60);
  else if (name.startsWith(word)) best = Math.max(best, 50);
  else if (word.length >= 3 && name.includes(word)) best = Math.max(best, 30);

  if (tool.tags.some(t => stem(t) === word)) best = Math.max(best, 40);
  else if (word.length >= 3 && tool.tags.some(t => stem(t).includes(word))) best = Math.max(best, 22);

  // The "match" field lists the problems a tool is used for, so it is the best signal for intent searches.
  if (words(tool.match).includes(word)) best = Math.max(best, 35);

  if (stem(tool.catLabel) === word || stem(tool.baseCatLabel || '') === word || tool.cat === word) {
    best = Math.max(best, 25);
  }

  if (words(tool.desc).includes(word)) best = Math.max(best, 15);
  else if (word.length >= 4 && tool.desc.toLowerCase().includes(word)) best = Math.max(best, 8);

  return best;
};

/** Returns a score for the whole query. 0 means the tool does not match every word. */
export const scoreTool = (tool: Tool, queryWords: string[]): number => {
  if (queryWords.length === 0) return 1;
  let total = 0;
  for (const word of queryWords) {
    const s = scoreWord(tool, word);
    if (s === 0) return 0;
    total += s;
  }
  return total + (tool.featured ? 2 : 0);
};

/** Score when only some words match. Returns 0 unless at least half of the words match. */
const scorePartial = (tool: Tool, queryWords: string[]): number => {
  let total = 0;
  let matched = 0;
  for (const word of queryWords) {
    const s = scoreWord(tool, word);
    if (s > 0) { total += s; matched++; }
  }
  return matched >= Math.ceil(queryWords.length / 2) ? total : 0;
};

/**
 * Tools matching the query, best match first. An empty query returns tools unchanged.
 * Tools matching every word come first; if none do, tools matching at least half the words are shown.
 */
export const searchTools = (tools: Tool[], query: string): Tool[] => {
  const queryWords = tokenize(query);
  if (queryWords.length === 0) return tools;
  const rank = (score: (t: Tool) => number) =>
    tools
      .map(tool => ({ tool, score: score(tool) }))
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
      .map(r => r.tool);

  const exact = rank(t => scoreTool(t, queryWords));
  if (exact.length > 0 || queryWords.length < 2) return exact;
  const partial = tools.map(tool => ({ tool, score: scorePartial(tool, queryWords) })).filter(r => r.score > 0);
  const top = Math.max(0, ...partial.map(r => r.score));
  // Keep only results close to the best one, so weak single-word hits do not pad the list.
  return partial
    .filter(r => r.score >= top * 0.6)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map(r => r.tool);
};
