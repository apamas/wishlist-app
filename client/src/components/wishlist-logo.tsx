export function WishlistLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <style>{`
        @keyframes wl-ribbon-draw {
          from { stroke-dashoffset: 14; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes wl-fade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .wl-ribbon {
            stroke-dasharray: 14;
            stroke-dashoffset: 14;
            animation: wl-ribbon-draw 220ms cubic-bezier(0.2,0.8,0.2,1) forwards;
          }
          .wl-body {
            opacity: 0;
            animation: wl-fade 300ms cubic-bezier(0.2,0.8,0.2,1) 80ms forwards;
          }
        }
      `}</style>
      <rect className="wl-body" x="2" y="10" width="20" height="11" rx="1.5" />
      <rect className="wl-body" x="1" y="7" width="22" height="3" rx="1" />
      <path className="wl-body" d="M 12,7 C 11,4.5 7,4 7.5,6 C 8.5,7.5 11,7.2 12,7" />
      <path className="wl-body" d="M 12,7 C 13,4.5 17,4 16.5,6 C 15.5,7.5 13,7.2 12,7" />
      <line className="wl-ribbon" x1="12" y1="7" x2="12" y2="21" />
    </svg>
  );
}
