import { useState } from 'react';

interface ToolLogoProps {
  /** Website URL of the tool (or a github.com/<owner> URL for repos). */
  url: string;
  name: string;
  /** Shown if no logo can be loaded. */
  fallback?: string;
  /** Rendered logo size in pixels. */
  size?: number;
  className?: string;
}

const getHostname = (url: string): string => {
  try {
    return new URL(url.startsWith('http') ? url : `https://${url}`).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

/**
 * Logo sources, tried in order:
 * 1. Google's favicon service at 128px (sharp for most well-known sites)
 * 2. DuckDuckGo's icon service (catches sites Google only has a tiny icon for)
 * 3. The tool's emoji, or its first letter
 */
const buildSources = (url: string): string[] => {
  const host = getHostname(url);
  if (!host) return [];
  return [
    `https://www.google.com/s2/favicons?domain=${host}&sz=128`,
    `https://icons.duckduckgo.com/ip3/${host}.ico`,
  ];
};

export default function ToolLogo({ url, name, fallback, size = 28, className }: ToolLogoProps) {
  const sources = buildSources(url);
  // Remember which URL the index belongs to, so a reused component starts over for a new tool.
  const [attempt, setAttempt] = useState({ url, index: 0 });
  const index = attempt.url === url ? attempt.index : 0;

  const next = () => setAttempt({ url, index: index + 1 });

  if (index >= sources.length) {
    return (
      <span className={className} aria-hidden="true">
        {fallback || name.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      key={sources[index]}
      src={sources[index]}
      alt={`${name} logo`}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={className}
      // A light tile keeps dark logos (GitHub, OpenAI, Notion…) visible on the dark theme.
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        background: '#f4f4f5',
        borderRadius: Math.max(3, Math.round(size / 6)),
        padding: Math.max(1, Math.round(size / 10)),
        boxSizing: 'border-box',
      }}
      onError={next}
      onLoad={(e) => {
        // Google returns a tiny generic globe when it has no real icon for a site.
        // Only skip it if a later source is left to try.
        if (index === 0 && e.currentTarget.naturalWidth < 32) next();
      }}
    />
  );
}
