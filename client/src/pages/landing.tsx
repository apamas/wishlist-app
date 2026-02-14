import { Gift, Leaf, Users, Shield, ArrowRight, Calendar, Star, Sparkles, Check } from "lucide-react";
import { WishlistLogo } from "@/components/wishlist-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Gift,
    title: "Coordinated Gifting",
    description: "Friends can see your wishlist and mark items as purchased — no more duplicate gifts or awkward surprises.",
    color: "text-rose-500",
    bg: "bg-rose-50 dark:bg-rose-950/30",
  },
  {
    icon: Calendar,
    title: "Gift Planner",
    description: "Never miss a birthday or holiday. See friends' upcoming events and jump straight to their wishlist.",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    icon: Leaf,
    title: "Sustainability Insights",
    description: "AI-powered environmental impact info for each item. Discover second-hand alternatives and make more conscious choices.",
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-950/30",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Wishlists are only accessible via a private link. Purchases stay anonymous — the surprise is always safe.",
    color: "text-violet-500",
    bg: "bg-violet-50 dark:bg-violet-950/30",
  },
];

const highlights = [
  "Free forever",
  "No credit card needed",
  "Works on any phone",
  "Share instantly",
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-1.5">
              <WishlistLogo className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight">Wishlist</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild data-testid="button-login-header">
              <a href="/api/login">Log in</a>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container px-4 py-16 md:py-28 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Thoughtful gifting, reimagined
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl mb-6 leading-[1.15]">
              The wishlist app that{" "}
              <span className="text-primary">actually makes gifting easy</span>
            </h1>

            <p className="text-lg text-muted-foreground md:text-xl mb-8 max-w-2xl mx-auto leading-relaxed">
              Create wishlists, share them with friends and family, track upcoming birthdays and holidays — and shop more sustainably. All in one place.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
              <Button size="lg" asChild className="gap-2 h-12 px-8 text-base" data-testid="button-get-started">
                <a href="/api/login">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base" data-testid="button-try-demo">
                <a href="/demo">Try Demo</a>
              </Button>
            </div>

            {/* Highlight pills */}
            <div className="flex flex-wrap gap-2 justify-center">
              {highlights.map(h => (
                <span key={h} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-green-500" />
                  {h}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Mock phone visual */}
        <section className="container px-4 pb-16 md:pb-24 md:px-8">
          <div className="mx-auto max-w-lg">
            <div className="rounded-3xl border-2 border-border bg-card shadow-2xl overflow-hidden">
              {/* Fake phone header */}
              <div className="bg-primary px-5 py-4 flex items-center justify-between">
                <span className="text-primary-foreground font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Gift Planner
                </span>
                <Star className="h-4 w-4 text-primary-foreground/70 fill-primary-foreground/70" />
              </div>
              {/* Fake event cards */}
              <div className="p-4 space-y-3 bg-background">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /> Coming Up · Next 30 Days
                </div>
                {[
                  { name: "Sarah M.", event: "Birthday 🎂", days: "2d", urgent: true },
                  { name: "James K.", event: "Christmas 🎄", days: "12d", urgent: false },
                  { name: "Priya S.", event: "Diwali 🪔", days: "28d", urgent: false },
                ].map(item => (
                  <div key={item.name} className={`rounded-xl border p-3 flex items-center gap-3 ${item.urgent ? "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/30" : ""}`}>
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {item.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.event}</p>
                    </div>
                    <Badge className={`text-xs font-semibold ${item.urgent ? "bg-orange-500 text-white" : "bg-primary text-primary-foreground"}`}>
                      {item.days}
                    </Badge>
                    <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <Gift className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
              {/* Fake bottom nav */}
              <div className="border-t bg-background px-6 py-3 flex justify-around">
                {[
                  { icon: Calendar, label: "Planner", active: true },
                  { icon: Users, label: "Friends", active: false },
                  { icon: Gift, label: "Wishlist", active: false },
                  { icon: Shield, label: "Settings", active: false },
                ].map(item => (
                  <div key={item.label} className={`flex flex-col items-center gap-0.5 ${item.active ? "text-primary" : "text-muted-foreground"}`}>
                    <item.icon className="h-4 w-4" />
                    <span className="text-[9px] font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="container px-4 py-16 md:py-24 md:px-8 border-t">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl font-bold text-center mb-3 tracking-tight">
              Everything you need for thoughtful gifting
            </h2>
            <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
              From wishlists to gift planning to sustainability insights — we've thought of it all.
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <Card key={feature.title} className="border hover:shadow-md transition-shadow">
                  <CardContent className="pt-6 pb-5">
                    <div className={`rounded-xl ${feature.bg} p-3 w-fit mb-4`}>
                      <feature.icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <h3 className="text-base font-semibold mb-1.5">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="container px-4 py-16 md:py-24 md:px-8">
          <div className="mx-auto max-w-3xl">
            <Card className="bg-primary text-primary-foreground border-0 overflow-hidden">
              <CardContent className="py-12 px-8 text-center relative">
                <div className="absolute top-4 right-6 opacity-10">
                  <Gift className="h-24 w-24" />
                </div>
                <Users className="h-10 w-10 mx-auto mb-5 opacity-80" />
                <h2 className="text-2xl md:text-3xl font-bold mb-3 tracking-tight">
                  Ready to simplify gift-giving?
                </h2>
                <p className="text-primary-foreground/80 mb-7 max-w-md mx-auto leading-relaxed">
                  Join people using Wishlist to coordinate gifts, track upcoming moments, and make more sustainable choices.
                </p>
                <Button size="lg" variant="secondary" asChild className="gap-2 h-12 px-8" data-testid="button-create-wishlist">
                  <a href="/api/login">
                    Create Your Wishlist
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <WishlistLogo className="h-5 w-5 text-primary" />
              <span className="font-bold">Wishlist</span>
            </div>
            <p className="text-sm text-muted-foreground">Making gift-giving more thoughtful and sustainable.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
