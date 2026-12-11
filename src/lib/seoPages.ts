import { Tool } from '../types';
import { slugify } from './slug';

/** Shared by the runtime hook (src/lib/useSeo.ts) and the build-time prerender (scripts/prerender.mjs). */
export const SITE_URL = 'https://starkive-one.vercel.app';
export const SITE_NAME = 'Starkive';
export const DEFAULT_OG_IMAGE = '/og-image.png';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

const clip = (s: string, max: number) => (s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…');

export const STATIC_PAGES: Record<string, PageMeta> = {
  '/': {
    path: '/',
    title: 'Starkive — Find the Right AI Tool for Any Task',
    description: 'Describe what you want to do and find the AI tool that does it. A hand-curated directory of AI tools and open-source GitHub projects, free to search and compare.',
  },
  '/browse': {
    path: '/browse',
    title: 'Browse AI Tools by Category | Starkive',
    description: 'Search and filter a curated directory of AI tools by category and price. Find tools for writing, image generation, video, coding, agents and more.',
  },
  '/categories': {
    path: '/categories',
    title: 'AI Tool Categories | Starkive',
    description: 'Explore AI tools grouped by what they do: chatbots, image and video generation, coding, voice, agents, productivity and more.',
  },
  '/repos': {
    path: '/repos',
    title: 'Top Open-Source AI GitHub Repositories | Starkive',
    description: 'Curated, star-ranked open-source AI repositories on GitHub: agents, local LLMs, inference frameworks and more. Sort, explore and save the ones you like.',
  },
  '/compare': {
    path: '/compare',
    title: 'Compare AI Tools Side by Side | Starkive',
    description: 'Pick up to four AI tools and compare their category, pricing and what each is best for in one table. Share the comparison with a link.',
  },
  '/how-it-works': {
    path: '/how-it-works',
    title: 'How Starkive Works | Starkive',
    description: 'How to find the right AI tool on Starkive: describe your task, search by category, compare options and save your favourites.',
  },
  '/about': {
    path: '/about',
    title: 'About Starkive | Starkive',
    description: 'Starkive is an independent, hand-curated AI tools directory built by Anuj Shete to help people find the right tool at the right moment.',
  },
  '/privacy': {
    path: '/privacy',
    title: 'Privacy Policy | Starkive',
    description: 'Starkive has no accounts and collects no user data. Read which third-party services the site loads and what stays in your browser.',
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Use | Starkive',
    description: 'The terms for using Starkive, an independent directory of AI tools. Listings are informational and not endorsements.',
  },
  '/profile': {
    path: '/profile',
    title: 'Your Toolkit | Starkive',
    description: 'Your saved AI tools and GitHub repositories, stored privately in your browser.',
    noindex: true,
  },
  '/manage': { path: '/manage', title: 'Manage | Starkive', description: 'Admin.', noindex: true },
  '/coming-soon': { path: '/coming-soon', title: 'Coming soon | Starkive', description: 'This page is on its way.', noindex: true },
};

export const NOT_FOUND_META: PageMeta = {
  path: '/404',
  title: 'Page not found | Starkive',
  description: 'That page does not exist. Browse the Starkive AI tools directory instead.',
  noindex: true,
};

export const websiteJsonLd = (): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/browse?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
});

/** Metadata for a single tool page. No ratings or reviews are ever emitted. */
export function toolMeta(tool: Tool, hasPreview = false): PageMeta {
  const path = `/tool/${tool.id}`;
  const free = /free/i.test(tool.price);
  const category = tool.baseCatLabel || tool.catLabel;
  return {
    path,
    title: `${tool.name} — ${category} AI Tool | Starkive`,
    description: clip(`${tool.desc.replace(/[.\s]+$/, '')}. Pricing: ${tool.price}. Compare ${tool.name} with similar ${category.toLowerCase()} tools on Starkive.`, 158),
    image: hasPreview ? `/images/tools/${slugify(tool.name)}.jpg` : undefined,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: tool.name,
        description: tool.desc,
        applicationCategory: `${category} AI tool`,
        operatingSystem: 'Web',
        url: tool.url,
        ...(free ? { isAccessibleForFree: true } : {}),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
          { '@type': 'ListItem', position: 3, name: tool.name, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  };
}
