import { Calendar, Heart, Settings, Users } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export function BottomNav() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading || !user) return null;

  const isActive = (path: string) => {
    if (path === "/" || path === "/planner") {
      return location === "/" || location === "/planner";
    }
    return location === path || location.startsWith(path + "/");
  };

  const navItems = [
    { path: "/", icon: Calendar, label: "Planner" },
    { path: "/friends", icon: Users, label: "Friends" },
    { path: "/wishlist", icon: Heart, label: "Wishlist" },
    { path: "/profile", icon: Settings, label: "Settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <a
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-2 transition-colors ${
                active 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`bottom-nav-${item.label.toLowerCase()}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
