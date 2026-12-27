"use client";

import { useEffect, useRef } from "react";

export function useEntrance<T extends SVGCircleElement | HTMLImageElement>(offset?: number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || media.matches || offset === 100) return;

    let disposed = false;
    let animation: { revert(): void } | undefined;
    function stop() {
      disposed = true;
      animation?.revert();
      node?.style.removeProperty("stroke-dashoffset");
    }
    media.addEventListener("change", stop, { once: true });
    void import("animejs")
      .then(({ animate }) => {
        if (disposed) return;
        const timing = { duration: 260, ease: "outQuad" } as const;
        if (offset === undefined) {
          animation = animate(node, { ...timing, translateY: [8, 0], opacity: [0, 0.26] });
        } else {
          // Leave the SVG attribute under React's control as the timer ticks.
          const draw = { value: 100 };
          animation = animate(draw, {
            ...timing,
            value: offset,
            onUpdate: () => {
              node.style.strokeDashoffset = String(draw.value);
            },
            onComplete: () => {
              node.style.removeProperty("stroke-dashoffset");
            },
          });
        }
      })
      .catch(stop);
    return () => {
      media.removeEventListener("change", stop);
      stop();
    };
  }, [offset]);
  return ref;
}
