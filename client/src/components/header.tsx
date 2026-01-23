import { Calendar, Gift, Heart, LogOut, Settings, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";

export function Header() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/" || path === "/planner") {
      return location === "/" || location === "/planner";
    }
    return location === path || location.startsWith(path + "/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-4 px-4 md:px-8">
        <a href="/" className="flex items-center gap-2" data-testid="link-home">
          <Gift className="h-6 w-6 text-primary" />
          <span className="text-xl font-semibold hidden sm:inline">Wishlist</span>
        </a>

        {!isLoading && user && (
          <nav className="flex items-center gap-1">
            <Button 
              variant={isActive("/planner") ? "secondary" : "ghost"} 
              asChild 
              data-testid="link-planner"
              size="sm"
            >
              <a href="/" className="gap-2">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Planner</span>
              </a>
            </Button>
            <Button 
              variant={isActive("/friends") ? "secondary" : "ghost"} 
              asChild 
              data-testid="link-friends"
              size="sm"
            >
              <a href="/friends" className="gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Friends</span>
              </a>
            </Button>
            <Button 
              variant={isActive("/wishlist") ? "secondary" : "ghost"} 
              asChild 
              data-testid="link-wishlist"
              size="sm"
            >
              <a href="/wishlist" className="gap-2">
                <Heart className="h-4 w-4" />
                <span className="hidden sm:inline">My Personal Wishlist</span>
              </a>
            </Button>
            <Button 
              variant={isActive("/profile") ? "secondary" : "ghost"} 
              asChild 
              data-testid="link-profile-nav"
              size="sm"
            >
              <a href="/profile" className="gap-2">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Settings</span>
              </a>
            </Button>
          </nav>
        )}

        <div className="flex items-center gap-2">
          <ThemeToggle />
          
          {!isLoading && user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full" data-testid="button-user-menu">
                  <Avatar className="h-9 w-9">
                    <AvatarImage 
                      src={user.profileImageUrl || undefined} 
                      alt={user.firstName || "User"} 
                    />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    {user.firstName && (
                      <p className="font-medium" data-testid="text-user-name">
                        {user.firstName} {user.lastName}
                      </p>
                    )}
                    {user.email && (
                      <p className="w-[200px] truncate text-sm text-muted-foreground" data-testid="text-user-email">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/profile" className="cursor-pointer" data-testid="link-profile">
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Profile
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/api/logout" className="cursor-pointer" data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          
          {!isLoading && !user && (
            <Button asChild data-testid="button-login">
              <a href="/api/login">Log in</a>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
