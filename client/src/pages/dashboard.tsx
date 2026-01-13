import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Gift, Loader2 } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemCard } from "@/components/item-card";
import { ItemForm } from "@/components/item-form";
import { ShareDialog } from "@/components/share-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import type { Wishlist, Item, InsertItem } from "@shared/schema";

interface WishlistWithItems extends Wishlist {
  items: Item[];
  purchasedItemIds: number[];
}

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      toast({ title: "Session expired", description: "Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [authLoading, user, toast]);

  const { data: wishlist, isLoading, error } = useQuery<WishlistWithItems>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: Partial<InsertItem>) => {
      return apiRequest("POST", "/api/items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      setIsFormOpen(false);
      setEditingItem(null);
      toast({ title: "Item added", description: "Your item has been added to the wishlist." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to add item.", variant: "destructive" });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertItem> }) => {
      return apiRequest("PATCH", `/api/items/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      setIsFormOpen(false);
      setEditingItem(null);
      toast({ title: "Item updated", description: "Your item has been updated." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to update item.", variant: "destructive" });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({ title: "Item removed", description: "The item has been removed from your wishlist." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to delete item.", variant: "destructive" });
    },
  });

  function handleFormSubmit(values: Partial<InsertItem>) {
    if (editingItem) {
      updateItemMutation.mutate({ id: editingItem.id, data: values });
    } else {
      createItemMutation.mutate({ ...values, wishlistId: wishlist?.id });
    }
  }

  function handleEdit(item: Item) {
    setEditingItem(item);
    setIsFormOpen(true);
  }

  function handleDelete(item: Item) {
    if (confirm(`Are you sure you want to remove "${item.name}"?`)) {
      deleteItemMutation.mutate(item.id);
    }
  }

  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingItem(null);
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container px-4 py-8 md:px-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 md:px-8 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold" data-testid="text-wishlist-title">
              {wishlist?.title || "My Wishlist"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {user?.firstName ? `Welcome back, ${user.firstName}!` : "Manage your wishlist items"}
            </p>
          </div>
          <div className="flex gap-2">
            {wishlist?.shareToken && (
              <ShareDialog shareToken={wishlist.shareToken} />
            )}
            <Button onClick={() => setIsFormOpen(true)} className="gap-2" data-testid="button-add-item">
              <Plus className="h-4 w-4" />
              Add Item
            </Button>
          </div>
        </div>

        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-24 mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4 mt-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {error && (
          <Card className="border-destructive">
            <CardContent className="py-8 text-center">
              <p className="text-destructive">Failed to load wishlist. Please try again.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && wishlist?.items?.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
                <Gift className="h-8 w-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">Your wishlist is empty</CardTitle>
              <CardDescription className="mb-6">
                Add items you'd like to receive and share your wishlist with friends and family.
              </CardDescription>
              <Button onClick={() => setIsFormOpen(true)} className="gap-2" data-testid="button-add-first-item">
                <Plus className="h-4 w-4" />
                Add Your First Item
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && wishlist?.items && wishlist.items.length > 0 && (
          <div className="space-y-4">
            {wishlist.items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                isOwner={true}
                isPurchased={wishlist.purchasedItemIds?.includes(item.id)}
                onEdit={() => handleEdit(item)}
                onDelete={() => handleDelete(item)}
              />
            ))}
          </div>
        )}
      </main>

      <ItemForm
        open={isFormOpen}
        onOpenChange={handleCloseForm}
        onSubmit={handleFormSubmit}
        item={editingItem}
        isLoading={createItemMutation.isPending || updateItemMutation.isPending}
      />
    </div>
  );
}
