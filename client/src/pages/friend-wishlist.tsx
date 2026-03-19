import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Gift, Loader2, Baby, Heart, Home, Cake, List } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemCard } from "@/components/item-card";
import { PurchaseModal } from "@/components/purchase-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { getApiBase } from "@/lib/api";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { useRoute, useLocation } from "wouter";
import type { Item, User, Wishlist, WishlistType } from "@shared/schema";
import { wishlistTypeLabels } from "@shared/schema";

interface WishlistWithItems extends Wishlist {
  items: Item[];
  purchasedItemIds: number[];
}

interface FriendWishlistsData {
  owner: User;
  wishlists: WishlistWithItems[];
}

const wishlistTypeIcons: Record<WishlistType, typeof Gift> = {
  general: List,
  baby_registry: Baby,
  wedding: Heart,
  housewarming: Home,
  birthday: Cake,
};

export default function FriendWishlist() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/friends/:userId/wishlist");
  const [purchaseItem, setPurchaseItem] = useState<Item | null>(null);
  const [selectedWishlistId, setSelectedWishlistId] = useState<number | null>(null);

  const friendUserId = params?.userId;

  const { data: friendData, isLoading, error } = useQuery<FriendWishlistsData>({
    queryKey: ["/api/friends", friendUserId, "wishlists"],
    queryFn: async () => {
      const res = await fetch(getApiBase() + `/api/friends/${friendUserId}/wishlists`, { credentials: "include" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to fetch wishlists");
      }
      return res.json();
    },
    enabled: !!user && !!friendUserId,
  });

  const purchaseMutation = useMutation({
    mutationFn: async ({ itemId, giftingMethod }: { itemId: number; giftingMethod: string }) => {
      return apiRequest("POST", `/api/friends/${friendUserId}/items/${itemId}/purchase`, { giftingMethod });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends", friendUserId, "wishlists"] });
      setPurchaseItem(null);
      toast({ title: "Gift marked", description: "You've marked this item as a gift you'll give." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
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

  const selectedWishlist = selectedWishlistId 
    ? friendData?.wishlists.find(w => w.id === selectedWishlistId)
    : null;

  if (selectedWishlist) {
    const Icon = wishlistTypeIcons[selectedWishlist.type as WishlistType] || List;
    const availableItems = selectedWishlist.items.filter(item => !selectedWishlist.purchasedItemIds.includes(item.id));

    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl py-8 px-4 md:px-8">
          <Button 
            variant="ghost" 
            onClick={() => setSelectedWishlistId(null)} 
            className="mb-4" 
            data-testid="button-back-to-wishlists"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Wishlists
          </Button>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-primary/10 p-3">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">{selectedWishlist.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={friendData?.owner.profileImageUrl || undefined} />
                        <AvatarFallback className="text-xs">{getUserInitials(friendData?.owner!)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-muted-foreground">
                        {getUserDisplayName(friendData?.owner!)}
                      </span>
                      <Badge variant="secondary">
                        {wishlistTypeLabels[selectedWishlist.type as WishlistType]}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {availableItems.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {selectedWishlist.items.length === 0 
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
        ) : friendData ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={friendData.owner.profileImageUrl || undefined} />
                    <AvatarFallback className="text-lg">{getUserInitials(friendData.owner)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{getUserDisplayName(friendData.owner)}'s Wishlists</CardTitle>
                    <CardDescription>
                      {friendData.wishlists.length} wishlist{friendData.wishlists.length !== 1 ? 's' : ''}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {friendData.wishlists.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No wishlists yet.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {friendData.wishlists.map((wishlist) => {
                  const Icon = wishlistTypeIcons[wishlist.type as WishlistType] || List;
                  const availableCount = wishlist.items.filter(item => !wishlist.purchasedItemIds.includes(item.id)).length;
                  
                  return (
                    <Card 
                      key={wishlist.id} 
                      className="hover-elevate cursor-pointer"
                      onClick={() => setSelectedWishlistId(wishlist.id)}
                      data-testid={`card-wishlist-${wishlist.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="rounded-full bg-primary/10 p-2">
                            <Icon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{wishlist.title}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary">
                                {wishlistTypeLabels[wishlist.type as WishlistType]}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {availableCount} item{availableCount !== 1 ? 's' : ''} available
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}
