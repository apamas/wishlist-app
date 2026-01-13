import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Gift, Loader2 } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemCard } from "@/components/item-card";
import { PurchaseModal } from "@/components/purchase-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { useRoute, useLocation } from "wouter";
import type { Item, User } from "@shared/schema";

interface FriendWishlistData {
  id: number;
  title: string;
  owner: User;
  items: Item[];
  purchasedItemIds: number[];
}

export default function FriendWishlist() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/friends/:userId/wishlist");
  const [purchaseItem, setPurchaseItem] = useState<Item | null>(null);

  const friendUserId = params?.userId;

  const { data: wishlist, isLoading, error } = useQuery<FriendWishlistData>({
    queryKey: ["/api/friends", friendUserId, "wishlist"],
    queryFn: async () => {
      const res = await fetch(`/api/friends/${friendUserId}/wishlist`, { credentials: "include" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to fetch wishlist");
      }
      return res.json();
    },
    enabled: !!user && !!friendUserId,
  });

  const purchaseMutation = useMutation({
    mutationFn: async ({ itemId, giftingMethod }: { itemId: number; giftingMethod: string }) => {
      return apiRequest("POST", `/api/friends/${friendUserId}/wishlist/purchase`, { itemId, giftingMethod });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends", friendUserId, "wishlist"] });
      setPurchaseItem(null);
      toast({ title: "Gift marked", description: "You've marked this item as a gift you'll give." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message || "Failed to mark purchase.", variant: "destructive" });
    },
  });

  function handlePurchase(method: string) {
    if (!purchaseItem) return;
    purchaseMutation.mutate({ itemId: purchaseItem.id, giftingMethod: method });
  }

  function getUserDisplayName(u: User) {
    if (u.firstName || u.lastName) {
      return `${u.firstName || ""} ${u.lastName || ""}`.trim();
    }
    return u.email || "User";
  }

  function getUserInitials(u: User) {
    if (u.firstName) return u.firstName[0].toUpperCase();
    if (u.email) return u.email[0].toUpperCase();
    return "U";
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl py-8 px-4 md:px-8">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl py-8 px-4 md:px-8">
          <Button variant="ghost" onClick={() => setLocation("/friends")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Friends
          </Button>
          <Card>
            <CardContent className="py-12 text-center">
              <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{(error as Error).message}</p>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const availableItems = wishlist?.items.filter(item => !wishlist.purchasedItemIds.includes(item.id)) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container max-w-4xl py-8 px-4 md:px-8">
        <Button variant="ghost" onClick={() => setLocation("/friends")} className="mb-4" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Friends
        </Button>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : wishlist ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={wishlist.owner.profileImageUrl || undefined} />
                    <AvatarFallback className="text-lg">{getUserInitials(wishlist.owner)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{getUserDisplayName(wishlist.owner)}'s Wishlist</CardTitle>
                    <CardDescription>{wishlist.title}</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {availableItems.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {wishlist.items.length === 0 
                      ? "This wishlist is empty." 
                      : "All items have been claimed!"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {availableItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isOwner={false}
                    onPurchase={() => setPurchaseItem(item)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}

        <PurchaseModal
          open={!!purchaseItem}
          onOpenChange={(open) => !open && setPurchaseItem(null)}
          itemName={purchaseItem?.name || ""}
          onConfirm={handlePurchase}
          isLoading={purchaseMutation.isPending}
        />
      </main>
    </div>
  );
}
