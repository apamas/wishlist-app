import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Gift, Loader2, AlertCircle, ArrowLeft, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ItemCard } from "@/components/item-card";
import { PurchaseModal } from "@/components/purchase-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { getApiBase } from "@/lib/api";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Wishlist, Item, GiftingMethod } from "@shared/schema";

interface WishlistOwner {
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

interface SharedWishlist extends Wishlist {
  items: Item[];
  purchasedItemIds: number[];
  owner: WishlistOwner | null;
}

export default function SharedWishlist() {
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();
  const [purchasingItem, setPurchasingItem] = useState<Item | null>(null);

  const { data: wishlist, isLoading, error } = useQuery<SharedWishlist>({
    queryKey: ["/api/shared", token],
    queryFn: async () => {
      const res = await fetch(getApiBase() + `/api/shared/${token}`);
      if (!res.ok) throw new Error("Failed to load wishlist");
      return res.json();
    },
    enabled: !!token,
  });

  const purchaseMutation = useMutation({
    mutationFn: async ({ itemId, giftingMethod }: { itemId: number; giftingMethod: GiftingMethod }) => {
      return apiRequest("POST", `/api/shared/${token}/purchase`, { itemId, giftingMethod });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shared", token] });
      setPurchasingItem(null);
      toast({ 
        title: "Item marked as purchased", 
        description: "The wishlist owner will see this as fulfilled. Other gift-givers won't see it anymore." 
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to mark item as purchased.", variant: "destructive" });
    },
  });

  function handlePurchase(giftingMethod: GiftingMethod) {
    if (purchasingItem) {
      purchaseMutation.mutate({ itemId: purchasingItem.id, giftingMethod });
    }
  }

  const availableItems = wishlist?.items?.filter(
    (item) => !wishlist.purchasedItemIds?.includes(item.id)
  ) || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-2">
            <Gift className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold">Wishlist</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" asChild data-testid="button-create-own">
              <a href="/auth" className="gap-2">
                Create Your Own
              </a>
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 py-8 md:px-8 max-w-4xl mx-auto">
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-5 w-48" />
            <div className="mt-8 space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="py-6">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-full mt-4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {error && (
          <Card className="border-destructive">
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <CardTitle className="text-destructive mb-2">Wishlist not found</CardTitle>
              <CardDescription>
                This link may be invalid or the wishlist may have been removed.
              </CardDescription>
              <Button variant="outline" className="mt-6 gap-2" asChild>
                <a href="/">
                  <ArrowLeft className="h-4 w-4" />
                  Go Home
                </a>
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && wishlist && (
          <>
            <div className="mb-8">
              {wishlist.owner && (
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage 
                      src={wishlist.owner.profileImageUrl || undefined} 
                      alt={wishlist.owner.firstName || "User"} 
                    />
                    <AvatarFallback>
                      {wishlist.owner.firstName && wishlist.owner.lastName 
                        ? `${wishlist.owner.firstName[0]}${wishlist.owner.lastName[0]}`.toUpperCase()
                        : <User className="h-6 w-6" />
                      }
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-medium" data-testid="text-owner-name">
                      {wishlist.owner.firstName && wishlist.owner.lastName 
                        ? `${wishlist.owner.firstName} ${wishlist.owner.lastName}'s Wishlist`
                        : wishlist.owner.firstName 
                          ? `${wishlist.owner.firstName}'s Wishlist`
                          : "Wishlist"
                      }
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Mark items as purchased to help coordinate gifts
                    </p>
                  </div>
                </div>
              )}
              {!wishlist.owner && (
                <>
                  <h1 className="text-3xl font-semibold" data-testid="text-shared-wishlist-title">
                    {wishlist.title}
                  </h1>
                  <p className="text-muted-foreground mt-1">
                    Mark items as purchased to help coordinate gifts
                  </p>
                </>
              )}
            </div>

            {availableItems.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center">
                  <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
                    <Gift className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <CardTitle className="mb-2">All items have been purchased</CardTitle>
                  <CardDescription>
                    Everything on this wishlist has been claimed. Check back later for new items!
                  </CardDescription>
                </CardContent>
              </Card>
            )}

            {availableItems.length > 0 && (
              <div className="space-y-4">
                {availableItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isOwner={false}
                    isPurchased={false}
                    onPurchase={() => setPurchasingItem(item)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {purchasingItem && (
        <PurchaseModal
          open={!!purchasingItem}
          onOpenChange={(open) => !open && setPurchasingItem(null)}
          itemName={purchasingItem.name}
          onConfirm={handlePurchase}
          isLoading={purchaseMutation.isPending}
        />
      )}
    </div>
  );
}
