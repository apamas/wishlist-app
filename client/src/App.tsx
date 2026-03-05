import { Switch, Route, useLocation } from "wouter";
import { supabase } from "./lib/lib/supabase";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { AnimatePresence, motion } from "framer-motion";
import { ErrorBoundary } from "@/components/error-boundary";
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
import Groups from "@/pages/groups";
import { BottomNav } from "@/components/bottom-nav";
import { SplashScreen } from "@/components/splash-screen";

function HomePage() {
  useEffect(() => {
    const testConnection = async () => {
      const { data, error } = await supabase.auth.getSession();
      console.log("Supabase session:", data);
      console.log("Supabase error:", error);
    };

    testConnection();
  }, []);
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

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] },
};

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div {...pageTransition}>
      {children}
    </motion.div>
  );
}

function Router() {
  const [location] = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Switch key={location}>
        <Route path="/">{() => <AnimatedPage><HomePage /></AnimatedPage>}</Route>
        <Route path="/planner">{() => <AnimatedPage><Planner /></AnimatedPage>}</Route>
        <Route path="/wishlist">{() => <AnimatedPage><Dashboard /></AnimatedPage>}</Route>
        <Route path="/onboarding">{() => <AnimatedPage><Onboarding /></AnimatedPage>}</Route>
        <Route path="/profile">{() => <AnimatedPage><Profile /></AnimatedPage>}</Route>
        <Route path="/friends">{() => <AnimatedPage><Friends /></AnimatedPage>}</Route>
        <Route path="/friends/:userId/wishlist">{() => <AnimatedPage><FriendWishlist /></AnimatedPage>}</Route>
        <Route path="/groups">{() => <AnimatedPage><Groups /></AnimatedPage>}</Route>
        <Route path="/groups/:id">{() => <AnimatedPage><Groups /></AnimatedPage>}</Route>
        <Route path="/shared/:token">{() => <AnimatedPage><SharedWishlist /></AnimatedPage>}</Route>
        <Route path="/demo">{() => <AnimatedPage><Demo /></AnimatedPage>}</Route>
        <Route>{() => <AnimatedPage><NotFound /></AnimatedPage>}</Route>
      </Switch>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SplashScreen />
        <ThemeProvider defaultTheme="system" storageKey="wishlist-theme">
          <TooltipProvider>
            <Toaster />
            <Router />
            <BottomNav />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
