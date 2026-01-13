import { Gift, Leaf, Users, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

const features = [
  {
    icon: Gift,
    title: "Easy Gift Coordination",
    description: "Share your wishlist with friends and family. They can mark items as purchased to prevent duplicate gifts.",
  },
  {
    icon: Leaf,
    title: "Sustainability Insights",
    description: "Get helpful information about the environmental impact of items and discover second-hand alternatives.",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Your wishlist is only accessible via a private link. Gift purchases remain anonymous to maintain surprise.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2">
            <Gift className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold">Wishlist</span>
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
        <section className="container px-4 py-16 md:py-24 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Leaf className="h-4 w-4" />
              Sustainable gift-giving made easy
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl mb-6">
              Create wishlists that{" "}
              <span className="text-primary">make a difference</span>
            </h1>
            <p className="text-lg text-muted-foreground md:text-xl mb-8 max-w-2xl mx-auto">
              Share your wishlist with loved ones, coordinate gifts effortlessly, and make more sustainable choices together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="gap-2" data-testid="button-get-started">
                <a href="/api/login">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                <a href="#features">Learn More</a>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Free forever. No credit card required.
            </p>
          </div>
        </section>

        <section id="features" className="container px-4 py-16 md:py-24 md:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl font-bold text-center mb-4">
              Everything you need for thoughtful gifting
            </h2>
            <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
              Simple tools to create, share, and manage wishlists while making more sustainable choices.
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="hover-elevate">
                  <CardContent className="pt-6">
                    <div className="rounded-lg bg-primary/10 p-3 w-fit mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="container px-4 py-16 md:py-24 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Card className="bg-primary text-primary-foreground border-primary-border">
              <CardContent className="py-12 px-8">
                <Users className="h-12 w-12 mx-auto mb-6 opacity-80" />
                <h2 className="text-2xl md:text-3xl font-bold mb-4">
                  Ready to simplify gift-giving?
                </h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
                  Join thousands of people using Wishlist to coordinate gifts and make more sustainable choices.
                </p>
                <Button
                  size="lg"
                  variant="secondary"
                  asChild
                  className="gap-2"
                  data-testid="button-create-wishlist"
                >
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
              <Gift className="h-5 w-5 text-primary" />
              <span className="font-semibold">Wishlist</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Making gift-giving more thoughtful and sustainable.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
