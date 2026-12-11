import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getAllTools, getToolById } from '../lib/toolStore';
import { getCategoryMeta } from '../lib/taxonomy';
import { NOT_FOUND_META, STATIC_PAGES, PageMeta, toolMeta, websiteJsonLd } from '../lib/seoPages';
import { useSeo } from '../lib/useSeo';

/** One place that sets title/description/canonical/OG for whichever route is showing. */
export default function RouteSeo() {
  const { pathname, search } = useLocation();

  const meta: PageMeta = useMemo(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const toolMatch = path.match(/^\/tool\/(\d+)$/);
    if (toolMatch) {
      const tool = getToolById(parseInt(toolMatch[1], 10));
      return tool ? toolMeta(tool) : NOT_FOUND_META;
    }
    const page = STATIC_PAGES[path];
    if (!page) return NOT_FOUND_META;
    if (path === '/') return { ...page, jsonLd: [websiteJsonLd()] };
    if (path === '/browse') {
      const cat = new URLSearchParams(search).get('cat');
      if (cat && getAllTools().some(t => t.cat === cat)) {
        const label = getCategoryMeta(cat).label;
        return {
          ...page,
          title: `${label} Tools — Browse & Compare | Starkive`,
          description: `Browse and compare ${label} tools on Starkive. See pricing and what each tool is best for, then pick the right one for your task.`,
        };
      }
    }
    return page;
  }, [pathname, search]);

  useSeo(meta);
  return null;
}
