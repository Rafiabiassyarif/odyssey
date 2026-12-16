import { useEffect, useState } from 'react';

const COMPACT_VIEWPORT_QUERY = '(max-width: 899px), (max-height: 680px)';

export function isCompactViewportNow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;
}

/**
 * Returns true on phones, small tablets and old laptops (<=899px width)
 * or short screens (<=680px height, e.g. 844x390 or 800x600), so HUD and menus
 * stay compact and collision-free on every handheld orientation.
 */
export function useCompactViewport(): boolean {
  const [compact, setCompact] = useState<boolean>(() => isCompactViewportNow());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia(COMPACT_VIEWPORT_QUERY);
    const update = () => setCompact(mq.matches);
    update();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      window.addEventListener('resize', update);
      return () => {
        mq.removeEventListener('change', update);
        window.removeEventListener('resize', update);
      };
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return compact;
}
