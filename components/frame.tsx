"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A template running in an iframe. The iframe gets a viewport at least `minWidth` px wide
 * and is scaled down to fit its box, so small cards still show the desktop layout.
 */
export function Frame({ slug, minWidth = 1000, title, lazy = false, inert = false, className = "" }: {
  slug: string;
  minWidth?: number;
  title: string;
  lazy?: boolean;
  /** Thumbnail mode: no clicks or focus inside the iframe. */
  inert?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const viewport = Math.max(width, minWidth);
  const scale = width / viewport;

  return (
    <div ref={box} inert={inert} className={`relative overflow-hidden ${className}`}>
      {width > 0 && (
        <iframe
          src={`/preview/${slug}.html`}
          title={title}
          loading={lazy ? "lazy" : undefined}
          className="absolute top-0 left-0 origin-top-left border-0"
          style={{ width: viewport, height: `${100 / scale}%`, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}
