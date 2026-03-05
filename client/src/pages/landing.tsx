import { ArrowRight } from "lucide-react";
import { WishlistBrand } from "@/components/wishlist-brand";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center">
        <div className="flex justify-center mb-8">
          <WishlistBrand animated textOnly />
        </div>

        <p className="text-lg text-muted-foreground mb-10 max-w-sm mx-auto leading-relaxed" data-testid="text-landing-tagline">
          Create and share wishlists with the people you care about.
        </p>

        <div className="flex flex-col items-center gap-4">
          <Button size="lg" asChild className="gap-2" data-testid="button-get-started">
            <a href="/api/login">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </a>
          </Button>

          <a
            href="/demo"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-try-demo"
          >
            Try Demo
          </a>
        </div>
      </div>
    </div>
  );
}
