import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAllTools } from '../lib/toolStore';
import { getCategorySummaries, getMainTags, resolveCategory, toolHasTag } from '../lib/taxonomy';
import { searchTools } from '../lib/search';
import { ToolCard } from '../components/ToolCard';
import { Tool } from '../types';
import { cn } from '../lib/utils';
import { Plus, Search, Sparkles } from 'lucide-react';
import AddToolModal from '../components/AddToolModal';
import { isAdminAuthenticated } from '../lib/adminAuth';
import React from 'react';

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tools, setTools] = useState<Tool[]>([]);
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [catFilter, setCatFilter] = useState(searchParams.get('cat') || 'all');
  const [catsExpanded, setCatsExpanded] = useState(false);
  const [tagFilter, setTagFilter] = useState(searchParams.get('tag') || '');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(isAdminAuthenticated());

  const revealRefs = useRef<HTMLElement[]>([]);

  const loadTools = () => {
    setTools(getAllTools());
  };

  useEffect(() => {
    loadTools();
    const handleAdminChanged = (e: any) => setIsAdmin(Boolean(e.detail));
    window.addEventListener('starkive_tools_updated', loadTools);
    window.addEventListener('starkive_admin_changed', handleAdminChanged);
    return () => {
      window.removeEventListener('starkive_tools_updated', loadTools);
      window.removeEventListener('starkive_admin_changed', handleAdminChanged);
    };
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    const c = searchParams.get('cat');
    const f = searchParams.get('filter');
    setTagFilter(searchParams.get('tag') || '');
    if (q !== null) setQuery(q);
    if (c !== null) setCatFilter(c);
    if (f !== null) setFilter(f);
  }, [searchParams]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });

    revealRefs.current.forEach((ref) => { if (ref) observer.observe(ref); });
    return () => observer.disconnect();
  }, [tools]);

  const addToReveal = (el: HTMLElement | null) => {
    if (el && !revealRefs.current.includes(el)) revealRefs.current.push(el);
  };

  const activeCat = resolveCategory(tools, catFilter);
  const matchesFilters = (t: Tool) => {
    const matchesFilter = filter === 'featured' ? t.featured : true;
    const matchesCat = activeCat === 'all' ? true : t.cat === activeCat;
    const matchesTag = tagFilter ? toolHasTag(t, tagFilter) : true;
    return matchesFilter && matchesCat && matchesTag;
  };
  // Ranked results when searching, original order otherwise.
  const filteredTools = searchTools(tools.filter(matchesFilters), query);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'all') next.set(key, value); else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const categories = getCategorySummaries(tools);
  const mainTags = getMainTags(tools);

  // Collapsed bar shows the biggest categories, plus the selected one so it is never hidden.
  const COLLAPSED_CATEGORY_COUNT = 6;
  const visibleCategories = catsExpanded
    ? categories
    : categories.filter((c, i) => i < COLLAPSED_CATEGORY_COUNT || c.value === activeCat);
  const hiddenCount = catsExpanded ? 0 : categories.length - visibleCategories.length;

  return (
    <div className="page active">
      <div className="browse-header">
        <div className="section-title-block reveal" ref={addToReveal}>
          <div className="sec-label">AI Tools Directory ({tools.length} Tools)</div>
          <h1 className="sec-title">Browse<br /><em>all tools</em></h1>
        </div>

        <div className="browse-search-wrap reveal mt-8" ref={addToReveal}>
          <input
            type="text"
            placeholder="Search by name, category, feature or problem…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); updateParam('q', e.target.value); }}
          />
        </div>

        <div className="tools-filters wrap reveal" ref={addToReveal}>
          <button
            className={cn("tfilter", activeCat === 'all' && "active")}
            onClick={() => { setCatFilter('all'); updateParam('cat', 'all'); }}
          >
            All ({tools.length})
          </button>
          {visibleCategories.map(cat => (
            <button
              key={cat.value}
              className={cn("tfilter", activeCat === cat.value && "active")}
              onClick={() => { setCatFilter(cat.value); updateParam('cat', cat.value); }}
            >
              {cat.icon} {cat.label} ({cat.count})
            </button>
          ))}
          {hiddenCount > 0 && (
            <button
              className="tfilter !border-dashed"
              aria-expanded={catsExpanded}
              onClick={() => setCatsExpanded(true)}
            >
              + {hiddenCount} more ▾
            </button>
          )}
          {catsExpanded && categories.length > COLLAPSED_CATEGORY_COUNT && (
            <button
              className="tfilter !border-dashed"
              aria-expanded={catsExpanded}
              onClick={() => setCatsExpanded(false)}
            >
              Show less ▴
            </button>
          )}
        </div>

        {mainTags.length > 0 && (
          <div className="tools-filters wrap reveal" ref={addToReveal} aria-label="Popular tags">
            <span className="text-white3 text-[11px] font-mono uppercase self-center mr-1">Tags</span>
            {mainTags.map(({ tag, count }) => (
              <button
                key={tag}
                className={cn("tfilter", tagFilter.toLowerCase() === tag && "active")}
                onClick={() => { const next = tagFilter.toLowerCase() === tag ? '' : tag; setTagFilter(next); updateParam('tag', next); }}
              >
                #{tag} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      <section className="section !pt-[60px]">
        {filteredTools.length > 0 ? (
          <div className="tools-grid">
            {filteredTools.map(tool => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-black2 border border-border rounded-2xl p-8 max-w-xl mx-auto">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="font-syne text-lg font-bold uppercase text-white mb-1">No tools found</h3>
            <p className="text-white3 text-xs mb-6">
              Couldn't find any tool matching "{query}". Would you like to add it to the directory?
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-accent text-black font-syne text-xs uppercase font-bold px-5 py-2.5 rounded-xl hover:opacity-90 transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus size={15} /> + Add This Website Now
            </button>
          </div>
        )}
      </section>

      {/* Add Tool Modal */}
      <AddToolModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          setIsAddModalOpen(false);
          loadTools();
        }}
      />
    </div>
  );
}
