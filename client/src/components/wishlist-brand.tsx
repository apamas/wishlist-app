import { useEffect, useRef, useState } from "react";

interface WishlistBrandProps {
  animated?: boolean;
  textOnly?: boolean;
  className?: string;
}

export function WishlistBrand({ animated = false, textOnly = false, className = "" }: WishlistBrandProps) {
  const textRef = useRef<SVGTextElement>(null);
  const iconClipRef = useRef<SVGRectElement>(null);
  const [dashLen, setDashLen] = useState(1200);
  const [offset, setOffset] = useState(animated ? 1200 : 0);
  const [showFill, setShowFill] = useState(!animated);
  const [fillOpacity, setFillOpacity] = useState(animated ? 0 : 1);

  useEffect(() => {
    if (!animated) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setOffset(0);
      setShowFill(true);
      setFillOpacity(1);
      return;
    }

    const el = textRef.current;
    if (!el) return;

    let cancelled = false;
    let rafId: number;

    let len: number;
    try {
      len = (el as any).getTotalLength?.() || 1200;
    } catch {
      len = 1200;
    }
    setDashLen(len);
    setOffset(len);

    const duration = 2000;
    let start: number | null = null;
    const ease = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const frame = (ts: number) => {
      if (cancelled) return;
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setOffset(len * (1 - ease(progress)));
      if (progress < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setShowFill(true);
        let fadeStart: number | null = null;
        const fadeDuration = 400;
        const fadeFrame = (ts2: number) => {
          if (cancelled) return;
          if (!fadeStart) fadeStart = ts2;
          const p = Math.min((ts2 - fadeStart) / fadeDuration, 1);
          setFillOpacity(p);
          if (p < 1) rafId = requestAnimationFrame(fadeFrame);
        };
        rafId = requestAnimationFrame(fadeFrame);
      }
    };

    const timer = setTimeout(() => { rafId = requestAnimationFrame(frame); }, 100);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [animated]);

  useEffect(() => {
    if (!animated || textOnly) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const iconEl = iconClipRef.current;
    if (!iconEl) return;

    if (prefersReduced) {
      iconEl.setAttribute("width", "60");
      return;
    }

    let cancelled = false;
    let rafId: number;

    iconEl.setAttribute("width", "0");
    let start: number | null = null;
    const duration = 400;
    const ease = (t: number) => 1 - Math.pow(1 - t, 2);
    const iconFrame = (ts: number) => {
      if (cancelled) return;
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      iconEl.setAttribute("width", String(ease(progress) * 60));
      if (progress < 1) rafId = requestAnimationFrame(iconFrame);
    };
    rafId = requestAnimationFrame(iconFrame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [animated, textOnly]);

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
        <text
          ref={textRef}
          x="110"
          y="54"
          textAnchor="middle"
          fontFamily="'Dancing Script', cursive"
          fontWeight="700"
          fontSize="52"
          fill={showFill ? "#4F6B5E" : "transparent"}
          fillOpacity={fillOpacity}
          stroke="#4F6B5E"
          strokeWidth={animated ? 1.5 : 0}
          strokeDasharray={animated ? dashLen : undefined}
          strokeDashoffset={animated ? offset : undefined}
          style={{ paintOrder: "stroke fill" }}
        >
          WishList
        </text>
      </svg>
    </div>
  );
}
