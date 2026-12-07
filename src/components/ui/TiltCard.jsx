import { useRef, useEffect, useCallback } from 'react';
import { useScrollReveal } from '../../hooks/useScrollUi';

export default function TiltCard({ children, className = '', style = {}, intensity = 8, onClick }) {
  const { ref: cardRef, revealed, reveal } = useScrollReveal();
  const frameRef = useRef(0);
  const pointer = useRef(null);

  const resetTilt = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    const card = cardRef.current;
    if (!card) return;
    delete card.dataset.tilting;
    card.style.removeProperty('--ihub-tilt-rx');
    card.style.removeProperty('--ihub-tilt-ry');
  }, [cardRef]);

  useEffect(() => () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
  }, []);

  const handlePointerMove = useCallback((event) => {
    const card = cardRef.current;
    if (!card || event.pointerType !== 'mouse' || !revealed ||
        document.documentElement.hasAttribute('data-ihub-scrolling') ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pointer.current = { x: event.clientX, y: event.clientY };
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      if (!card.isConnected || document.documentElement.hasAttribute('data-ihub-scrolling')) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const { x, y } = pointer.current;
      const clamp = (value) => Math.max(-1, Math.min(1, value));
      const rx = clamp((y - rect.top - rect.height / 2) / (rect.height / 2)) * -intensity;
      const ry = clamp((x - rect.left - rect.width / 2) / (rect.width / 2)) * intensity;
      card.style.setProperty('--ihub-tilt-rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ihub-tilt-ry', `${ry.toFixed(2)}deg`);
      if (card.dataset.tilting !== 'true') card.dataset.tilting = 'true';
    });
  }, [cardRef, intensity, revealed]);

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      onFocusCapture={reveal}
      onClick={onClick}
      data-revealed={revealed}
      className={`ihub-reveal ihub-tilt ${className}`}
      style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
    >
      {children}
    </div>
  );
}
