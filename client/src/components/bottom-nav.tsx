import { Calendar, Heart, Settings, Users, Users2 } from "lucide-react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";

export function BottomNav() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading || !user || location === "/demo") return null;

  const isActive = (path: string) => {
    if (path === "/" || path === "/planner") {
      return location === "/" || location === "/planner";
    }
    return location === path || location.startsWith(path + "/");
  };

  const navItems = [
    { path: "/",        icon: Calendar, label: "Planner"  },
    { path: "/friends", icon: Users,    label: "Friends"  },
    { path: "/groups",  icon: Users2,   label: "Groups"   },
    { path: "/wishlist",icon: Heart,    label: "Wishlist" },
    { path: "/profile", icon: Settings, label: "Settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:hidden safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon  = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`press flex flex-col items-center justify-center gap-1 px-4 py-2 min-w-[64px] transition-colors ${
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`bottom-nav-${item.label.toLowerCase()}`}
            >
              {active ? (
                <motion.div
                  layout
                  className="rounded-xl p-1.5 bg-primary/10"
                  transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <motion.div whileTap={{ scale: 0.9 }}>
                    <Icon className="h-5 w-5" />
                  </motion.div>
                </motion.div>
              ) : (
                <div className="rounded-xl p-1.5">
                  <Icon className="h-5 w-5" />
                </div>
              )}
              <span className={`text-[10px] font-medium ${active ? "text-primary" : ""}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* iPhone home indicator safe area */}
      <div className="h-safe-b" />
    </nav>
  );
}
