import { useEffect, useState } from 'react';

/**
 * True once the element is within `margin` of the screen (site speed, 1 Dec 2026). The home page's testimonial films
 * set their poster only then, so their pictures (about 400 KB together) no longer download with the page; they still
 * arrive well before the visitor scrolls to them. The film boxes have a fixed shape (aspect-ratio in CSS), so
 * nothing moves when a poster appears. Browsers without IntersectionObserver get the poster at once.
 */
export default function useNearViewport(ref, margin = '800px 0px') {
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (near) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, ref, margin]);
  return near;
}
