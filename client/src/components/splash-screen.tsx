import { useEffect, useState } from "react";
import { WishlistWordmark } from "./wishlist-wordmark";

export function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("wl-splash-shown")) return;
    sessionStorage.setItem("wl-splash-shown", "1");
    setVisible(true);
    const fadeTimer = setTimeout(() => setFading(true), 1400);
    const hideTimer = setTimeout(() => setVisible(false), 1800);
    return () => { clearTimeout(fadeTimer); clearTimeout(hideTimer); };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-background"
      style={{
        transition: "opacity 400ms cubic-bezier(0.2,0.8,0.2,1)",
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? "none" : "auto",
      }}
    >
      <div className="flex flex-col items-center gap-3">
        <WishlistWordmark size="lg" className="text-primary" />
        <p
          className="text-sm text-muted-foreground"
          style={{
            opacity: fading ? 0 : 1,
            transition: "opacity 300ms ease 400ms",
          }}
        >
          Thoughtful gifting
        </p>
      </div>
    </div>
  );
}
