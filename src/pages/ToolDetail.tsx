import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getToolById, getAllTools } from '../lib/toolStore';
import { Tool, Review } from '../types';
import { Heart, Sparkles, Layers } from 'lucide-react';
import { cn } from '../lib/utils';
import { ToolCard } from '../components/ToolCard';

export default function ToolDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tool, setTool] = useState<Tool | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'alternatives'>('overview');

  const revealRefs = useRef<HTMLElement[]>([]);

  const loadReviews = (toolId: number) => {
    const all = JSON.parse(localStorage.getItem('starkive_tool_reviews') || '[]');
    const toolReviews = all.filter((r: Review) => r.toolId === toolId);
    toolReviews.sort((a: Review, b: Review) => b.rating - a.rating);
    setReviews(toolReviews);
  };

  useEffect(() => {
    if (!id) return;
    const found = getToolById(parseInt(id));
    if (found) {
      setTool(found);
      loadReviews(found.id);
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
  }, [tool, activeTab]);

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

  const submitReview = () => {
    if (!tool || !reviewName.trim() || !reviewText.trim()) return;
    const all = JSON.parse(localStorage.getItem('starkive_tool_reviews') || '[]');
    const newReview: Review = {
      id: Date.now(),
      toolId: tool.id,
      name: reviewName.trim(),
      text: reviewText.trim(),
      rating: reviewRating,
      date: new Date().toISOString(),
    };
    localStorage.setItem('starkive_tool_reviews', JSON.stringify([...all, newReview]));
    setReviewName('');
    setReviewText('');
    setReviewRating(5);
    loadReviews(tool.id);
  };

  if (!tool) return null;

  const allTools = getAllTools();
  const alternatives = allTools
    .filter(t => t.id !== tool.id && (t.cat === tool.cat || t.tags.some(tag => tool.tags.includes(tag))))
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
          <div className="tool-icon-wrap !w-20 !h-20 !text-4xl shadow-xl">{tool.icon}</div>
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
          <span className="badge bg-white/10 text-xs py-1.5 px-3">
            <span className="stars">{tool.stars}</span> {tool.rating} ({tool.ratingCount} reviews)
          </span>
          {tool.featured && (
            <span className="badge badge-feat text-xs py-1.5 px-3">★ Top Featured Pick</span>
          )}
        </div>

        <p className="hero-sub reveal !max-w-[700px] !text-lg" ref={addToReveal}>{tool.desc}</p>

        <div className="tool-tags reveal mb-8" ref={addToReveal}>
          {tool.tags.map(tag => (
            <span
              key={tag}
              className="tool-tag !text-xs !py-1.5 !px-3 hover:border-accent cursor-pointer"
              onClick={() => navigate(`/browse?q=${encodeURIComponent(tag)}`)}
            >
              #{tag}
            </span>
          ))}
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

      {/* Tabs Navigation */}
      <div className="border-b border-border bg-black2 sticky top-[70px] z-[100] px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex gap-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-4 text-xs font-syne font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'border-accent text-accent'
                : 'border-transparent text-white3 hover:text-white'
            }`}
          >
            Overview & Reviews
          </button>
          <button
            onClick={() => setActiveTab('alternatives')}
            className={`py-4 text-xs font-syne font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'alternatives'
                ? 'border-accent text-accent'
                : 'border-transparent text-white3 hover:text-white'
            }`}
          >
            <Sparkles size={14} /> Top Alternatives ({alternatives.length})
          </button>
        </div>
      </div>

      {/* Tab 1: Overview & Reviews */}
      {activeTab === 'overview' && (
        <section className="section border-t border-border">
          <div className="section-row reveal" ref={addToReveal}>
            <div className="section-title-block">
              <div className="sec-label">Community Insights</div>
              <h2 className="sec-title">What people<br /><em>think</em></h2>
            </div>
          </div>

          <div className="testimonials-grid reveal mb-12" ref={addToReveal}>
            {reviews.length > 0 ? (
              reviews.map((r, i) => (
                <div key={i} className="testimonial">
                  <div className="text-[#f0c040] mb-3 text-base">{'★'.repeat(r.rating)}</div>
                  <p className="testimonial-quote !text-sm">{r.text}</p>
                  <div className="testimonial-author">
                    <div className="author-avatar bg-accent/10 text-accent">
                      {r.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="author-name">{r.name}</div>
                      <div className="author-role">{new Date(r.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 bg-black2 border border-border rounded-xl text-white3 col-span-full text-center">
                No user reviews submitted yet. Share your experience with {tool.name} below!
              </div>
            )}
          </div>

          {/* Review Submission Form */}
          <div className="review-form reveal max-w-xl mx-auto" ref={addToReveal}>
            <h3 className="font-syne text-xl font-bold uppercase text-white mb-4">
              Leave a Review for {tool.name}
            </h3>
            <input
              type="text"
              placeholder="Your Name"
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
            />
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(parseInt(e.target.value))}
            >
              <option value="5">★★★★★ - 5 Stars (Exceptional)</option>
              <option value="4">★★★★☆ - 4 Stars (Great)</option>
              <option value="3">★★★☆☆ - 3 Stars (Good)</option>
              <option value="2">★★☆☆☆ - 2 Stars (Fair)</option>
              <option value="1">★☆☆☆☆ - 1 Star (Poor)</option>
            </select>
            <textarea
              placeholder="Write your honest review and use case..."
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />
            <button className="btn-primary w-full justify-center" onClick={submitReview}>
              Submit Review
            </button>
          </div>
        </section>
      )}

      {/* Tab 3: Alternatives */}
      {activeTab === 'alternatives' && (
        <section className="section !py-12 max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <div className="sec-label !text-xs text-accent">Smart Similarity Match</div>
            <h2 className="font-syne text-2xl md:text-3xl font-bold uppercase tracking-tight text-white">
              Best Alternatives to {tool.name}
            </h2>
            <p className="text-white3 text-sm mt-1">
              Looking for other options in the {tool.catLabel} category? Check out these top recommendations:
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
