import { useEffect, useRef, useState } from 'react';

let revealObserver;
const revealCallbacks = new Map();

function observeReveal(element, reveal) {
  if (!('IntersectionObserver' in window)) {
    reveal();
    return () => {};
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const callback = revealCallbacks.get(entry.target);
        revealCallbacks.delete(entry.target);
        revealObserver.unobserve(entry.target);
        callback?.();
      }
    }, { threshold: 0, rootMargin: '80px 0px' });
  }
  revealCallbacks.set(element, reveal);
  revealObserver.observe(element);
  return () => {
    revealCallbacks.delete(element);
    revealObserver?.unobserve(element);
  };
}

export function useScrollReveal() {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || revealed) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return undefined;
    }
    return observeReveal(element, () => setRevealed(true));
  }, [revealed]);
  return { ref, revealed, reveal: () => setRevealed(true) };
}

// React state changes only when the threshold is crossed, not at every pixel.
// An optional media query prevents a hidden mobile widget doing desktop work.
export function useScrollThreshold(threshold, mediaQuery) {
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    const media = mediaQuery ? window.matchMedia(mediaQuery) : null;
    let previous;
    let listening = false;
    const update = () => {
      const next = (!media || media.matches) && window.scrollY > threshold;
      if (next !== previous) {
        previous = next;
        setPassed(next);
      }
    };
    const sync = () => {
      const shouldListen = !media || media.matches;
      if (shouldListen && !listening) {
        window.addEventListener('scroll', update, { passive: true });
        listening = true;
      } else if (!shouldListen && listening) {
        window.removeEventListener('scroll', update);
        listening = false;
      }
      update();
    };
    media?.addEventListener('change', sync);
    window.addEventListener('pageshow', sync);
    sync();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('pageshow', sync);
      media?.removeEventListener('change', sync);
    };
  }, [threshold, mediaQuery]);
  return passed;
}
