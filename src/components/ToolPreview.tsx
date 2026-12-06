import { useState } from 'react';
import { Tool } from '../types';
import { previewPath } from '../lib/slug';

/**
 * Screenshot of the tool's website. Looks for tool.image, then /images/tools/<name>.jpg.
 * Renders nothing if the file does not exist, so tools without a screenshot show no broken image.
 */
export default function ToolPreview({ tool }: { tool: Tool }) {
  const src = tool.image || previewPath(tool.name);
  const [failedSrc, setFailedSrc] = useState('');

  if (failedSrc === src) return null;

  return (
    <figure className="mt-2 mb-0">
      <a href={tool.url} target="_blank" rel="noopener noreferrer" className="block">
        <img
          src={src}
          alt={`Screenshot of the ${tool.name} website`}
          width={1280}
          height={800}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="w-full max-w-[900px] border border-border"
          style={{ aspectRatio: '16 / 10', objectFit: 'cover', objectPosition: 'top' }}
        />
      </a>
      <figcaption className="text-white3 text-[11px] font-mono mt-2">
        Website preview · click to visit {tool.url.replace(/^https?:\/\/(www\.)?/, '')}
      </figcaption>
    </figure>
  );
}
