import { useEffect, useRef } from 'react';
import './forty-two.js';

/** Container must have an explicit height; animation is decorative by default. */
export function FortyTwo({ className, style, color = '#ff5555', fps = 14, fontSize = 14, label }) {
  const host = useRef(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let player;
    const sync = () => {
      player?.destroy();
      player = undefined;
      if (!document.hidden) {
        player = window.FortyTwo.mount(element, { color, fps, fontSize });
        // The original player reads the same media query at mount time.
        const pre = element.querySelector('pre');
        if (pre) pre.setAttribute('aria-hidden', 'true');
      }
    };
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    sync();
    return () => {
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      player?.destroy();
    };
  }, [color, fps, fontSize]);

  return <div ref={host} className={className} style={style} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} />;
}
