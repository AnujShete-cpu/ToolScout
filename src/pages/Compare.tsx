import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, X, ExternalLink, Search, Link2, Check } from 'lucide-react';
import { getAllTools } from '../lib/toolStore';
import { searchTools } from '../lib/search';
import { getCategorySummaries } from '../lib/taxonomy';
import { Tool } from '../types';
import ToolLogo from '../components/ToolLogo';

const MAX_TOOLS = 4;
const COLLAPSED_CATEGORY_COUNT = 6;
const COLLAPSED_TOOL_COUNT = 6;

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [catPick, setCatPick] = useState<string | null>(null);
  const [catsExpanded, setCatsExpanded] = useState(false);
  const [toolsExpanded, setToolsExpanded] = useState(false);

  const allTools = useMemo(() => getAllTools(), []);

  // Selected tool ids live in the URL (?tools=1,2,3) so a comparison can be shared.
  const selected: Tool[] = useMemo(() => {
    const ids = (params.get('tools') || '')
      .split(',')
      .map(n => parseInt(n, 10))
      .filter(n => !Number.isNaN(n));
    const seen = new Set<number>();
    const out: Tool[] = [];
    for (const id of ids) {
      const t = allTools.find(x => x.id === id);
      if (t && !seen.has(id)) {
        seen.add(id);
        out.push(t);
      }
    }
    return out.slice(0, MAX_TOOLS);
  }, [params, allTools]);

  const setSelected = (tools: Tool[]) => {
    const next = new URLSearchParams(params);
    if (tools.length) next.set('tools', tools.map(t => t.id).join(','));
    else next.delete('tools');
    setParams(next, { replace: true });
  };

  const add = (tool: Tool) => {
    if (selected.length >= MAX_TOOLS || selected.some(t => t.id === tool.id)) return;
    setSelected([...selected, tool]);
    setQuery('');
  };
  const remove = (id: number) => setSelected(selected.filter(t => t.id !== id));

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return searchTools(allTools, q)
      .filter(t => !selected.some(s => s.id === t.id))
      .slice(0, 6);
  }, [query, allTools, selected]);

  const categories = useMemo(() => getCategorySummaries(allTools), [allTools]);
  // Default to the first picked tool's category, otherwise the biggest one.
  const activeCat = catPick ?? selected[0]?.cat ?? categories[0]?.value ?? '';
  const catTools = useMemo(() => allTools.filter(t => t.cat === activeCat), [allTools, activeCat]);
  const shownTools = toolsExpanded ? catTools : catTools.slice(0, COLLAPSED_TOOL_COUNT);
  const visibleCategories = catsExpanded
    ? categories
    : categories.filter((c, i) => i < COLLAPSED_CATEGORY_COUNT || c.value === activeCat);
  const hiddenCount = catsExpanded ? 0 : categories.length - visibleCategories.length;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable; ignore */
    }
  };

  const rows: { label: string; render: (t: Tool) => ReactNode }[] = [
    { label: 'Category', render: t => t.catLabel },
    { label: 'Pricing', render: t => <span className="font-mono text-white">{t.price}</span> },
    {
      label: 'Badges',
      render: t => (t.badges?.length ? t.badges.map(b => b.label).join(', ') : '—'),
    },
    {
      label: 'Tags',
      render: t => (t.tags?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {t.tags.map(tag => (
            <span key={tag} className="bg-black3 border border-border text-white2 px-2 py-0.5 rounded-md text-[11px]">{tag}</span>
          ))}
        </div>
      ) : '—'),
    },
    { label: 'About', render: t => <span className="text-white2 leading-relaxed">{t.desc}</span> },
    {
      label: 'Website',
      render: t => (
        <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-accent inline-flex items-center gap-1 hover:underline">
          Visit <ExternalLink size={12} />
        </a>
      ),
    },
    {
      label: 'Details',
      render: t => (
        <Link to={`/tool/${t.id}`} className="text-white2 hover:text-white underline underline-offset-2">View page</Link>
      ),
    },
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-6 pt-28 pb-12">
      <div className="mb-8">
        <div className="sec-label">Compare</div>
        <h1 className="font-syne text-3xl md:text-4xl font-bold uppercase text-white mt-2">Compare AI tools side by side</h1>
        <p className="text-white3 text-sm mt-3 max-w-xl">
          Pick up to {MAX_TOOLS} tools to see pricing, category and what each one is for in one view. Share the link to send your comparison to someone.
        </p>
      </div>

      {/* Picker */}
      <div className="relative max-w-xl mb-6">
        <div className="flex items-center gap-2 bg-black2 border border-border2 rounded-xl px-4 py-3">
          <Search size={16} className="text-white3" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            disabled={selected.length >= MAX_TOOLS}
            placeholder={selected.length >= MAX_TOOLS ? `Maximum of ${MAX_TOOLS} tools reached` : 'Search a tool to add…'}
            className="bg-transparent outline-none text-sm text-white w-full placeholder:text-white3"
          />
        </div>
        {results.length > 0 && (
          <ul className="absolute z-20 left-0 right-0 mt-1 bg-black2 border border-border2 rounded-xl overflow-hidden shadow-xl">
            {results.map(t => (
              <li key={t.id}>
                <button
                  onClick={() => add(t)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-black3 cursor-pointer"
                >
                  <ToolLogo url={t.url} name={t.name} fallback={t.icon} size={24} />
                  <span className="text-sm text-white">{t.name}</span>
                  <span className="text-[11px] text-white3 ml-auto">{t.catLabel}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {query.trim() && results.length === 0 && (
          <div className="absolute z-20 left-0 right-0 mt-1 bg-black2 border border-border2 rounded-xl px-4 py-3 text-xs text-white3">
            No matching tools.
          </div>
        )}
      </div>

      {/* Browse by category */}
      <div className="mb-8">
        <div className="text-[11px] text-white3 uppercase tracking-wider mb-3">Or pick from a category</div>
        <div className="tools-filters wrap mb-4">
          {visibleCategories.map(cat => (
            <button
              key={cat.value}
              className={`tfilter ${activeCat === cat.value ? 'active' : ''}`}
              onClick={() => { setCatPick(cat.value); setToolsExpanded(false); }}
            >
              {cat.icon} {cat.label} ({cat.count})
            </button>
          ))}
          {hiddenCount > 0 && (
            <button className="tfilter !border-dashed" aria-expanded={false} onClick={() => setCatsExpanded(true)}>
              + {hiddenCount} more ▾
            </button>
          )}
          {catsExpanded && categories.length > COLLAPSED_CATEGORY_COUNT && (
            <button className="tfilter !border-dashed" aria-expanded={true} onClick={() => setCatsExpanded(false)}>
              Show less ▴
            </button>
          )}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-[300px] overflow-y-auto pr-1">
          {shownTools.map(t => {
            const isIn = selected.some(s => s.id === t.id);
            const full = !isIn && selected.length >= MAX_TOOLS;
            return (
              <button
                key={t.id}
                onClick={() => (isIn ? remove(t.id) : add(t))}
                disabled={full}
                className={`flex items-center gap-3 text-left bg-black2 border rounded-xl px-3 py-2.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${isIn ? 'border-accent' : 'border-border hover:border-white2'}`}
              >
                <ToolLogo url={t.url} name={t.name} fallback={t.icon} size={24} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-white truncate">{t.name}</span>
                  <span className="block text-[11px] text-white3">{t.price}</span>
                </span>
                <span className={`text-[11px] ${isIn ? 'text-accent' : 'text-white3'}`}>{isIn ? '✓ Added' : '+ Add'}</span>
              </button>
            );
          })}
        </div>
        {catTools.length > COLLAPSED_TOOL_COUNT && (
          <button
            onClick={() => setToolsExpanded(v => !v)}
            aria-expanded={toolsExpanded}
            className="mt-3 text-xs text-white2 hover:text-white border border-dashed border-border2 rounded-full px-4 py-1.5 cursor-pointer"
          >
            {toolsExpanded ? 'Show less ▴' : `View all ${catTools.length} ▾`}
          </button>
        )}
      </div>

      {selected.length === 0 ? (
        <div className="bg-black2 border border-border rounded-2xl p-10 text-center">
          <h3 className="font-syne text-lg font-bold uppercase text-white mb-2">Nothing to compare yet</h3>
          <p className="text-white3 text-sm">Pick a category above and tap “+ Add” on two or more tools, or search for them by name.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-white3">
              {selected.length} of {MAX_TOOLS} selected{selected.length < 2 ? ' — add at least one more to compare' : ''}
            </span>
            <div className="flex items-center gap-3">
              <button onClick={copyLink} className="text-xs text-white2 hover:text-white inline-flex items-center gap-1.5 cursor-pointer">
                {copied ? <Check size={13} /> : <Link2 size={13} />} {copied ? 'Link copied' : 'Copy link'}
              </button>
              <button onClick={() => setSelected([])} className="text-xs text-white3 hover:text-white cursor-pointer">Clear all</button>
            </div>
          </div>

          <div className="overflow-x-auto border border-border rounded-2xl bg-black2">
            <table className="w-full text-sm text-left min-w-[640px] border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 w-28" />
                  {selected.map(t => (
                    <th key={t.id} className="p-4 align-top">
                      <div className="flex items-start gap-3">
                        <ToolLogo url={t.url} name={t.name} fallback={t.icon} size={32} />
                        <div className="min-w-0 flex-1">
                          <Link to={`/tool/${t.id}`} className="font-syne text-white font-bold hover:underline">{t.name}</Link>
                        </div>
                        <button
                          onClick={() => remove(t.id)}
                          aria-label={`Remove ${t.name}`}
                          className="text-white3 hover:text-white cursor-pointer"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <th scope="row" className="p-4 text-[11px] uppercase tracking-wider text-white3 font-medium align-top">{row.label}</th>
                    {selected.map(t => (
                      <td key={t.id} className="p-4 align-top text-white2">{row.render(t)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
