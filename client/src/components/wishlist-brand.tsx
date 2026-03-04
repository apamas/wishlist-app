import { useEffect, useRef } from "react";

interface WishlistBrandProps {
  animated?: boolean;
  textOnly?: boolean;
  className?: string;
}

export function WishlistBrand({ animated = false, textOnly = false, className = "" }: WishlistBrandProps) {
  const clipRef = useRef<SVGRectElement>(null);
  const iconClipRef = useRef<SVGRectElement>(null);

  useEffect(() => {
    if (!animated) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const iconEl = iconClipRef.current;
    if (iconEl) {
      if (prefersReduced) {
        iconEl.setAttribute("width", "60");
      } else {
        iconEl.setAttribute("width", "0");
        let start: number | null = null;
        const duration = 400;
        const ease = (t: number) => 1 - Math.pow(1 - t, 2);
        const iconFrame = (ts: number) => {
          if (!start) start = ts;
          const progress = Math.min((ts - start) / duration, 1);
          iconEl!.setAttribute("width", String(ease(progress) * 60));
          if (progress < 1) requestAnimationFrame(iconFrame);
        };
        requestAnimationFrame(iconFrame);
      }
    }

    const textEl = clipRef.current;
    if (textEl) {
      if (prefersReduced) {
        textEl.setAttribute("width", "220");
        return;
      }
      textEl.setAttribute("width", "0");
      const delay = 300;
      const duration = 1200;
      const ease = (t: number) => 1 - Math.pow(1 - t, 3);
      let start: number | null = null;
      const textFrame = (ts: number) => {
        if (!start) start = ts;
        const elapsed = ts - start;
        if (elapsed < delay) { requestAnimationFrame(textFrame); return; }
        const progress = Math.min((elapsed - delay) / duration, 1);
        textEl!.setAttribute("width", String(ease(progress) * 220));
        if (progress < 1) requestAnimationFrame(textFrame);
      };
      requestAnimationFrame(textFrame);
    }
  }, [animated]);

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      {!textOnly && (
        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" aria-hidden="true">
          <defs>
            <clipPath id="wl-icon-clip">
              <rect ref={iconClipRef} x="0" y="0" width={animated ? "0" : "60"} height="60" />
            </clipPath>
          </defs>
          <g clipPath="url(#wl-icon-clip)" stroke="#4F6B5E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="10" y="28" width="40" height="24" rx="2" />
            <rect x="8" y="20" width="44" height="8" rx="1.5" />
            <path d="M30 20 C28 13 18 12 19 16 C20 19 27 19.5 30 20" />
            <path d="M30 20 C32 13 42 12 41 16 C40 19 33 19.5 30 20" />
            <line x1="30" y1="20" x2="30" y2="52" />
            <line x1="8" y1="28" x2="52" y2="28" />
          </g>
        </svg>
      )}

      <svg width="220" height="70" viewBox="0 0 220 70" fill="none" aria-label="WishList">
        <defs>
          <clipPath id="wl-text-clip">
            <rect ref={clipRef} x="0" y="0" width={animated ? "0" : "220"} height="70" />
          </clipPath>
        </defs>
        <g clipPath="url(#wl-text-clip)">
          <text
            x="110"
            y="54"
            textAnchor="middle"
            fontFamily="'Dancing Script', cursive"
            fontWeight="700"
            fontSize="52"
            fill="#4F6B5E"
          >
            WishList
          </text>
        </g>
      </svg>
    </div>
  );
}
