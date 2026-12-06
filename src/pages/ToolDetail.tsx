import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getToolById, getAllTools } from '../lib/toolStore';
import { Tool } from '../types';
import { Heart, Layers } from 'lucide-react';
import { cn } from '../lib/utils';
import { ToolCard } from '../components/ToolCard';
import ToolLogo from '../components/ToolLogo';
import ToolPreview from '../components/ToolPreview';

export default function ToolDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tool, setTool] = useState<Tool | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  

  const revealRefs = useRef<HTMLElement[]>([]);

  useEffect(() => {
    if (!id) return;
    const found = getToolById(parseInt(id));
    if (found) {
      setTool(found);
      const bookmarks = JSON.parse(localStorage.getItem('starkive_bookmarks') || '[]');
      setIsBookmarked(bookmarks.includes(found.id));
    } else {
      navigate('/browse');
    }
  }, [id, navigate]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });
    revealRefs.current.forEach((ref) => { if (ref) observer.observe(ref); });
    return () => observer.disconnect();
  }, [tool]);

  const addToReveal = (el: HTMLElement | null) => {
    if (el && !revealRefs.current.includes(el)) revealRefs.current.push(el);
  };

  const toggleBookmark = () => {
    if (!tool) return;
      const bookmarks = JSON.parse(localStorage.getItem('starkive_bookmarks') || '[]');
    const newBookmarks = isBookmarked
      ? bookmarks.filter((bid: number) => bid !== tool.id)
      : [...bookmarks, tool.id];
    localStorage.setItem('starkive_bookmarks', JSON.stringify(newBookmarks));
    setIsBookmarked(!isBookmarked);
    
    const event = new CustomEvent('show-toast', {
      detail: isBookmarked ? 'Removed from bookmarks' : 'Bookmarked!'
    });
    window.dispatchEvent(event);
  };

  if (!tool) return null;

  const allTools = getAllTools();
  const alternatives = allTools
    .filter(t => t.id !== tool.id && t.name !== tool.name && (t.cat === tool.cat || t.tags.some(tag => tool.tags.includes(tag))))
    .slice(0, 3);

  return (
    <div className="page active min-h-screen">
      {/* Hero Section */}
      <section className="tool-detail-hero">
        <div className="flex items-center justify-between gap-4 mb-4">
          <button className="tool-detail-back reveal" onClick={() => navigate('/browse')} ref={addToReveal}>
            <span className="text-xl">←</span> Back to directory
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/compare?tools=${tool.id}`)}
              className="bg-black3 hover:bg-black4 border border-border text-white text-xs font-syne uppercase font-bold px-3 py-2 rounded-xl transition-all flex items-center gap-1.5"
            >
              <Layers size={14} /> Compare Tool
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 mb-6">
          <div className="tool-icon-wrap !w-20 !h-20 !text-4xl shadow-xl"><ToolLogo url={tool.url} name={tool.name} fallback={tool.icon} size={48} /></div>
          <div>
            <h1 className="hero-headline reveal !mb-2 !text-[clamp(32px,5vw,64px)]" ref={addToReveal}>
              {tool.name}
            </h1>
            <div className="tool-cat !text-sm flex items-center gap-2">
              <span>{tool.catLabel}</span>
              <span className="text-white3">•</span>
              <span className="text-white2 font-mono text-xs">{tool.url.replace(/^https?:\/\/(www\.)?/, '')}</span>
            </div>
          </div>
        </div>

        <div className="tool-badges reveal !justify-start mb-6" ref={addToReveal}>
          <span className="badge bg-white/10 text-xs py-1.5 px-3">{tool.price}</span>
          {tool.featured && (
            <span className="badge badge-feat text-xs py-1.5 px-3">★ Top Featured Pick</span>
          )}
        </div>

        <p className="hero-sub reveal !max-w-[700px] !text-lg" ref={addToReveal}>{tool.desc}</p>

        <div className="reveal mb-8" ref={addToReveal}>
          <div className="text-white3 text-[11px] font-mono uppercase tracking-wider mb-2">Category &amp; tags</div>
          <div className="tool-tags">
            <span
              className="tool-tag !text-xs !py-1.5 !px-3 !border-accent !text-accent cursor-pointer"
              onClick={() => navigate(`/browse?cat=${tool.cat}`)}
            >
              {tool.catLabel}
            </span>
            {tool.tags.map(tag => (
              <span
                key={tag}
                className="tool-tag !text-xs !py-1.5 !px-3 hover:border-accent cursor-pointer"
                onClick={() => navigate(`/browse?tag=${encodeURIComponent(tag)}`)}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-actions reveal flex-wrap" ref={addToReveal}>
          <a href={tool.url} className="btn-primary" target="_blank" rel="noopener noreferrer">
            Visit Website ↗
          </a>
          <button
            className={cn("bookmark-btn !w-[54px] !h-[54px] !text-xl", isBookmarked && "saved")}
            onClick={toggleBookmark}
            title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
          >
            <Heart size={20} fill={isBookmarked ? "currentColor" : "none"} />
          </button>
        </div>
      </section>

      {/* Website preview (shown only when a screenshot exists) */}
      <section className="section !py-0 !pb-10">
        <ToolPreview key={tool.id} tool={tool} />
      </section>

      {/* Alternatives */}
      {alternatives.length > 0 && (
        <section className="section border-t border-border">
          <div className="mb-8">
            <div className="sec-label !text-xs text-accent">Similar Tools</div>
            <h2 className="font-syne text-2xl md:text-3xl font-bold uppercase tracking-tight text-white">
              Alternatives to {tool.name}
            </h2>
            <p className="text-white3 text-sm mt-1">
              Other tools in the {tool.catLabel} category worth a look.
            </p>
          </div>
          <div className="tools-grid">
            {alternatives.map(alt => (
              <ToolCard key={alt.id} tool={alt} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
