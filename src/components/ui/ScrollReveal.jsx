import { useScrollReveal } from '../../hooks/useScrollUi';

export default function ScrollReveal({
  children, delay = 0, direction = 'up', className = '', style = {},
}) {
  const { ref, revealed, reveal } = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`ihub-reveal ${className}`}
      data-direction={direction}
      data-revealed={revealed}
      onFocusCapture={reveal}
      style={{ '--ihub-reveal-delay': `${Math.max(0, Math.min(delay, .10))}s`, ...style }}
    >
      {children}
    </div>
  );
}
