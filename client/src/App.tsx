import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import SharedWishlist from "@/pages/shared-wishlist";
import Friends from "@/pages/friends";
import FriendWishlist from "@/pages/friend-wishlist";
import Onboarding from "@/pages/onboarding";
import Profile from "@/pages/profile";
import Planner from "@/pages/planner";
import Demo from "@/pages/demo";
import { BottomNav } from "@/components/bottom-nav";

function HomePage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (user && !user.onboardingCompleted) {
    return <Onboarding />;
  }

  return user ? <Planner /> : <Landing />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/planner" component={Planner} />
      <Route path="/wishlist" component={Dashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/profile" component={Profile} />
      <Route path="/friends" component={Friends} />
      <Route path="/friends/:userId/wishlist" component={FriendWishlist} />
      <Route path="/shared/:token" component={SharedWishlist} />
      <Route path="/demo" component={Demo} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="wishlist-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
          <BottomNav />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
