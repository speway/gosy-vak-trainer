import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { masteryLottie } from "@/lib/mastery-lottie";

export function MasteryToast() {
  const host = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const container = host.current;
    if (!visible || !container) return;
    const timer = window.setTimeout(() => setVisible(false), 1500);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let anim: { destroy(): void } | undefined;
    function stop() {
      disposed = true;
      anim?.destroy();
      anim = undefined;
    }
    if (!media.matches) {
      media.addEventListener("change", stop, { once: true });
      void import("lottie-web/build/player/lottie_light")
        .then(({ default: lottie }) => {
          if (disposed) return;
          anim = lottie.loadAnimation({
            container,
            renderer: "svg",
            loop: false,
            autoplay: true,
            animationData: masteryLottie(),
          });
        })
        .catch(stop);
    }
    return () => {
      window.clearTimeout(timer);
      media.removeEventListener("change", stop);
      stop();
    };
  }, [visible]);

  return visible ? (
    <div className="mastery-toast" role="status">
      <span ref={host} aria-hidden />
      <CircleCheck aria-hidden />
      Знаю · 3/3
    </div>
  ) : null;
}
