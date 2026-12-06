import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllTools } from '../lib/toolStore';
import { getCategorySummaries, OTHER_CATEGORY } from '../lib/taxonomy';
import { Tool } from '../types';

export default function Categories() {
  const [tools, setTools] = useState<Tool[]>([]);
  const revealRefs = useRef<HTMLElement[]>([]);

  const loadTools = () => {
    setTools(getAllTools());
  };

  useEffect(() => {
    loadTools();
    window.addEventListener('starkive_tools_updated', loadTools);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });
    revealRefs.current.forEach((ref) => { if (ref) observer.observe(ref); });

    return () => {
      window.removeEventListener('starkive_tools_updated', loadTools);
      observer.disconnect();
    };
  }, []);

  const addToReveal = (el: HTMLElement | null) => {
    if (el && !revealRefs.current.includes(el)) revealRefs.current.push(el);
  };

  const categoryList = getCategorySummaries(tools);
  // Which smaller categories are grouped into "Other", so people can see what is inside it.
  const otherIncludes = Array.from(new Set(
    tools.filter(t => t.cat === OTHER_CATEGORY).map(t => t.baseCatLabel || '')
  )).filter(Boolean).sort();

  return (
    <div className="page active">
      <div className="ticker-wrap mt-[70px]">
        <div className="ticker-inner">
          {[...Array(2)].map((_, i) => (
            <React.Fragment key={i}>
              <span className="ticker-item"><span className="ticker-sep"></span>Browse Categories</span>
              <span className="ticker-item"><span className="ticker-sep"></span>Video Tools</span>
              <span className="ticker-item"><span className="ticker-sep"></span>AI Writing</span>
              <span className="ticker-item"><span className="ticker-sep"></span>Image Editing</span>
              <span className="ticker-item"><span className="ticker-sep"></span>Automation</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <section className="section min-h-[80vh]">
        <div className="section-row reveal" ref={addToReveal}>
          <div className="section-title-block">
            <div className="sec-label">Browse by Goal</div>
            <h2 className="sec-title">What are we<br /><em>trying to do?</em></h2>
          </div>
          <Link to="/browse" className="btn-primary self-end">All Tools ({tools.length}) →</Link>
        </div>
        <div className="cat-list reveal" ref={addToReveal}>
          {categoryList.map((cat, idx) => {
            const num = (idx + 1 < 10 ? '0' : '') + (idx + 1);
            return (
              <Link key={cat.value} to={`/browse?cat=${cat.value}`} className="cat-row">
                <span className="cat-row-num">{num}</span>
                <span className="cat-row-icon">{cat.icon}</span>
                <span className="cat-row-name">{cat.label}</span>
                <span className="cat-row-desc">
                  {cat.value === OTHER_CATEGORY && otherIncludes.length > 0
                    ? `Includes ${otherIncludes.join(', ')}`
                    : cat.desc || `Tools tailored for ${cat.label}`}
                </span>
                <span className="cat-row-count">{cat.count} tools</span>
                <span className="cat-arrow">→</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
