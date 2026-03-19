import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Gift, Loader2, Baby, Heart, Home, Cake, List, ArrowLeft, Trash2, FolderPlus, MoreHorizontal, Pencil, Leaf } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ItemCard } from "@/components/item-card";
import { ItemForm } from "@/components/item-form";
import { ShareDialog } from "@/components/share-dialog";
import { ShareAllWishlistsDialog } from "@/components/share-all-wishlists-dialog";
import { AddFromWishlistsDialog } from "@/components/add-from-wishlists-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { getApiBase } from "@/lib/api";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { QueryError } from "@/components/query-error";
import type { Wishlist, Item, InsertItem, WishlistType } from "@shared/schema";
import { wishlistTypeLabels } from "@shared/schema";

interface WishlistWithItems extends Wishlist {
  items: Item[];
  purchasedItemIds: number[];
}

const wishlistTypeIcons: Record<WishlistType, typeof Gift> = {
  general: List,
  baby_registry: Baby,
  wedding: Heart,
  housewarming: Home,
  birthday: Cake,
};

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();
  const [selectedWishlistId, setSelectedWishlistId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [isCreateWishlistOpen, setIsCreateWishlistOpen] = useState(false);
  const [newWishlistTitle, setNewWishlistTitle] = useState("");
  const [newWishlistType, setNewWishlistType] = useState<WishlistType>("general");

  useEffect(() => {
    if (location === "/wishlist") {
      setSelectedWishlistId(null);
    }
  }, [location]);

  useEffect(() => {
    if (!authLoading && !user) {
      toast({ title: "Session expired", description: "Logging in again...", variant: "destructive" });
      setTimeout(() => { window.location.href = "/auth"; }, 500);
    }
  }, [authLoading, user, toast]);

  const { data: wishlists, isLoading: wishlistsLoading, isError: wishlistsError, refetch: refetchWishlists } = useQuery<Wishlist[]>({
    queryKey: ["/api/wishlists"],
    enabled: !!user,
  });

  const { data: selectedWishlist, isLoading: wishlistLoading, error: wishlistError, refetch: refetchWishlist } = useQuery<WishlistWithItems>({
    queryKey: ["/api/wishlists", selectedWishlistId],
    queryFn: async () => {
      const res = await fetch(getApiBase() + `/api/wishlists/${selectedWishlistId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch wishlist");
      return res.json();
    },
    enabled: !!selectedWishlistId,
  });

  const createWishlistMutation = useMutation({
    mutationFn: async (data: { title: string; type: WishlistType }) => {
      return apiRequest("POST", "/api/wishlists", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists"] });
      setIsCreateWishlistOpen(false);
      setNewWishlistTitle("");
      setNewWishlistType("general");
      toast({ title: "Wishlist created", description: "Your new wishlist has been created." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to create wishlist.", variant: "destructive" });
    },
  });

  const deleteWishlistMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/wishlists/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists"] });
      setSelectedWishlistId(null);
      toast({ title: "Wishlist deleted", description: "The wishlist has been deleted." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to delete wishlist.", variant: "destructive" });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: Partial<InsertItem>) => {
      return apiRequest("POST", `/api/wishlists/${selectedWishlistId}/items`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists", selectedWishlistId] });
      setIsFormOpen(false);
      setEditingItem(null);
      toast({ title: "Item added", description: "Your item has been added to the wishlist." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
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
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists", selectedWishlistId] });
      setIsFormOpen(false);
      setEditingItem(null);
      toast({ title: "Item updated", description: "Your item has been updated." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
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
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists", selectedWishlistId] });
      toast({ title: "Item removed", description: "The item has been removed from your wishlist." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to delete item.", variant: "destructive" });
    },
  });

  const copyItemMutation = useMutation({
    mutationFn: async ({ itemId, targetWishlistId }: { itemId: number; targetWishlistId: number }) => {
      return apiRequest("POST", `/api/items/${itemId}/copy`, { targetWishlistId });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists", variables.targetWishlistId] });
      const targetWishlist = wishlists?.find(w => w.id === variables.targetWishlistId);
      toast({ 
        title: "Item copied", 
        description: `Item has been copied to "${targetWishlist?.title || 'wishlist'}".` 
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to copy item.", variant: "destructive" });
    },
  });

  function handleCopyItem(itemId: number, targetWishlistId: number) {
    copyItemMutation.mutate({ itemId, targetWishlistId });
  }

  function handleFormSubmit(values: Partial<InsertItem>) {
    if (editingItem) {
      updateItemMutation.mutate({ id: editingItem.id, data: values });
    } else {
      createItemMutation.mutate(values);
    }
  }

  function handleEdit(item: Item) {
    setEditingItem(item);
    setIsFormOpen(true);
  }

  function handleDelete(item: Item) {
    deleteItemMutation.mutate(item.id);
  }

  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingItem(null);
  }

  function handleCreateWishlist() {
    if (!newWishlistTitle.trim()) {
      toast({ title: "Error", description: "Please enter a title for your wishlist.", variant: "destructive" });
      return;
    }
    createWishlistMutation.mutate({ title: newWishlistTitle.trim(), type: newWishlistType });
  }

  function handleDeleteWishlist(id: number) {
    deleteWishlistMutation.mutate(id);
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

  if (selectedWishlistId) {
    if (wishlistLoading) {
      return (
        <div className="min-h-screen bg-background">
          <Header />
          <main className="container px-4 py-8 md:px-8 max-w-4xl mx-auto">
            <Button 
              variant="ghost" 
              onClick={() => setSelectedWishlistId(null)} 
              className="gap-2 mb-4"
              data-testid="button-back-to-wishlists"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Wishlists
            </Button>
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          </main>
        </div>
      );
    }

    if (wishlistError || !selectedWishlist) {
      return (
        <div className="min-h-screen bg-background">
          <Header />
          <main className="container px-4 py-8 md:px-8 max-w-4xl mx-auto">
            <Button 
              variant="ghost" 
              onClick={() => setSelectedWishlistId(null)} 
              className="gap-2 mb-4"
              data-testid="button-back-to-wishlists"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Wishlists
            </Button>
            <QueryError message="Couldn't load this wishlist" onRetry={() => refetchWishlist()} />
          </main>
        </div>
      );
    }

    const Icon = wishlistTypeIcons[selectedWishlist.type as WishlistType] || List;
    
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container px-4 py-8 md:px-8 max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => setSelectedWishlistId(null)} 
            className="gap-2 mb-4"
            data-testid="button-back-to-wishlists"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Wishlists
          </Button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-primary/10 p-2">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-semibold" data-testid="text-wishlist-title">
                  {selectedWishlist.title}
                </h1>
                <Badge variant="secondary" className="mt-1">
                  {wishlistTypeLabels[selectedWishlist.type as WishlistType]}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              {selectedWishlist.shareToken && (
                <ShareDialog shareToken={selectedWishlist.shareToken} />
              )}
              {wishlists && wishlists.filter(w => w.id !== selectedWishlistId).length > 0 && (
                <AddFromWishlistsDialog
                  targetWishlistId={selectedWishlistId!}
                  targetWishlistTitle={selectedWishlist.title}
                  otherWishlists={wishlists.filter(w => w.id !== selectedWishlistId)}
                  trigger={
                    <Button variant="outline" className="gap-2" data-testid="button-add-from-wishlists">
                      <FolderPlus className="h-4 w-4" />
                      Add from Wishlists
                    </Button>
                  }
                />
              )}
              <Button onClick={() => setIsFormOpen(true)} className="gap-2" data-testid="button-add-item">
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </div>
          </div>

          {selectedWishlist.items.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
                  <Gift className="h-8 w-8 text-muted-foreground" />
                </div>
                <CardTitle className="mb-2">This wishlist is empty</CardTitle>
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

          {selectedWishlist.items.length > 0 && (
            <div className="space-y-4">
              {selectedWishlist.items.map((item) => {
                const otherWishlists = wishlists?.filter(w => w.id !== selectedWishlistId) || [];
                return (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isOwner={true}
                    isPurchased={selectedWishlist.purchasedItemIds?.includes(item.id)}
                    onEdit={() => handleEdit(item)}
                    onDelete={() => handleDelete(item)}
                    otherWishlists={otherWishlists}
                    onCopyTo={(targetId) => handleCopyItem(item.id, targetId)}
                  />
                );
              })}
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

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <Header />
      <main className="container px-4 py-8 md:px-8 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold" data-testid="text-my-wishlists">
              My Wishlists
            </h1>
            <p className="text-muted-foreground mt-1">
              {user?.firstName ? `Welcome back, ${user.firstName}!` : "Create and manage your wishlists"}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {wishlists && wishlists.length > 0 && (
              <ShareAllWishlistsDialog wishlists={wishlists} />
            )}
            <Dialog open={isCreateWishlistOpen} onOpenChange={setIsCreateWishlistOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" data-testid="button-create-wishlist">
                  <Plus className="h-4 w-4" />
                  Create Wishlist
                </Button>
              </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Wishlist</DialogTitle>
                <DialogDescription>
                  Choose a type and name for your new wishlist.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="wishlist-type">Type</Label>
                  <Select value={newWishlistType} onValueChange={(value) => setNewWishlistType(value as WishlistType)}>
                    <SelectTrigger data-testid="select-wishlist-type">
                      <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(wishlistTypeLabels) as WishlistType[]).map((type) => {
                        const Icon = wishlistTypeIcons[type];
                        return (
                          <SelectItem key={type} value={type}>
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              {wishlistTypeLabels[type]}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wishlist-title">Title</Label>
                  <Input
                    id="wishlist-title"
                    value={newWishlistTitle}
                    onChange={(e) => setNewWishlistTitle(e.target.value)}
                    placeholder={wishlistTypeLabels[newWishlistType]}
                    data-testid="input-wishlist-title"
                  />
                </div>
                <Button 
                  onClick={handleCreateWishlist} 
                  className="w-full"
                  disabled={createWishlistMutation.isPending}
                  data-testid="button-confirm-create-wishlist"
                >
                  {createWishlistMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Create Wishlist
                </Button>
              </div>
            </DialogContent>
            </Dialog>
          </div>
        </div>

        {wishlistsLoading && !wishlistsError && (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-20 mt-2" />
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

        {wishlistsError && (
          <QueryError message="Couldn't load wishlists" onRetry={() => refetchWishlists()} />
        )}

        {!wishlistsLoading && !wishlistsError && wishlists?.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
                <Gift className="h-8 w-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No wishlists yet</CardTitle>
              <CardDescription className="mb-6">
                Create your first wishlist to start adding items you'd like to receive.
              </CardDescription>
              <Button onClick={() => setIsCreateWishlistOpen(true)} className="gap-2" data-testid="button-create-first-wishlist">
                <Plus className="h-4 w-4" />
                Create Your First Wishlist
              </Button>
            </CardContent>
          </Card>
        )}

        {!wishlistsLoading && wishlists && wishlists.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {wishlists.map((wishlist) => {
              const Icon = wishlistTypeIcons[wishlist.type as WishlistType] || List;
              return (
                <Card 
                  key={wishlist.id} 
                  className="cursor-pointer rounded-2xl border p-5 transition-shadow hover:shadow-sm"
                  onClick={() => setSelectedWishlistId(wishlist.id)}
                  data-testid={`card-wishlist-${wishlist.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-1.5">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm leading-tight">{wishlist.title}</p>
                        <Badge variant="secondary" className="mt-1">
                          {wishlistTypeLabels[wishlist.type as WishlistType]}
                        </Badge>
                        <p className="text-[13px] mt-2" style={{ color: '#6E8A7E' }}>
                          <Leaf className="h-3 w-3 inline mr-1" />
                          Sustainability insights on all items
                        </p>
                      </div>
                    </div>
                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => e.stopPropagation()}
                            data-testid={`button-menu-wishlist-${wishlist.id}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()} data-testid={`button-edit-wishlist-${wishlist.id}`}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={(e) => e.stopPropagation()}
                              data-testid={`button-delete-wishlist-${wishlist.id}`}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete permanently?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{wishlist.title}" and all its items. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteWishlist(wishlist.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            data-testid={`button-confirm-delete-wishlist-${wishlist.id}`}
                          >
                            Delete permanently
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
