import { useEffect, useRef } from "react";

interface WishlistWordmarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: { width: 90,  height: 28, wishSize: 17, listSize: 17, listX: 48 },
  md: { width: 130, height: 40, wishSize: 24, listSize: 24, listX: 69 },
  lg: { width: 220, height: 68, wishSize: 40, listSize: 40, listX: 116 },
};

export function WishlistWordmark({ className = "", size = "md" }: WishlistWordmarkProps) {
  const clipRef = useRef<SVGRectElement>(null);
  const { width, height, wishSize, listSize, listX } = sizes[size];

  useEffect(() => {
    const el = clipRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.setAttribute("width", String(width));
      return;
    }
    el.setAttribute("width", "0");
    let start: number | null = null;
    const duration = 600;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    function frame(ts: number) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      el!.setAttribute("width", String(ease(progress) * width));
      if (progress < 1) requestAnimationFrame(frame);
    }
    const raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [width]);

  const clipId = `wl-clip-${size}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className={className}
      aria-label="WishList"
    >
      <defs>
        <clipPath id={clipId}>
          <rect ref={clipRef} x="0" y="0" width={width} height={height} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <text
          x="0"
          y={height * 0.78}
          fontFamily="'Poppins', sans-serif"
          fontWeight="300"
          fontStyle="italic"
          fontSize={wishSize}
          fill="currentColor"
          opacity="0.9"
        >
          Wish
        </text>
        <text
          x={listX}
          y={height * 0.78}
          fontFamily="'Poppins', sans-serif"
          fontWeight="700"
          fontStyle="normal"
          fontSize={listSize}
          fill="currentColor"
        >
          List
        </text>
      </g>
    </svg>
  );
}
