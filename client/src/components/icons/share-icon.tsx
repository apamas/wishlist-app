import shareIconPath from "@assets/image_1769086896854.png";

interface ShareIconProps {
  className?: string;
}

export function ShareIcon({ className = "h-5 w-5" }: ShareIconProps) {
  return (
    <img 
      src={shareIconPath} 
      alt="" 
      className={`${className} dark:invert`}
      aria-hidden="true"
    />
  );
}
