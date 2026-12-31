import { useEffect, useEffectEvent, type RefObject } from 'react';

const longestStep = 50;

/**
 * Calls `onFrame` with the milliseconds since the last frame, while the element is in view. It does
 * nothing when the visitor asks for less motion.
 */
export function useFrames(
  element: RefObject<HTMLElement | null>,
  isRunning: boolean,
  onFrame: (step: number) => void,
) {
  const call = useEffectEvent(onFrame);

  useEffect(() => {
    if (!isRunning || !element.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let request = 0;
    let last: number | undefined;
    const tick = (now: number) => {
      if (last !== undefined) call(Math.min(longestStep, now - last));
      last = now;
      request = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      last = undefined;
      if (entry?.isIntersecting) request = requestAnimationFrame(tick);
    });
    observer.observe(element.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, [element, isRunning]);
}
