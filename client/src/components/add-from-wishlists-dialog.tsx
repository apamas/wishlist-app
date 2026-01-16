import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Check, Loader2, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CategoryBadge } from "@/components/category-badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import type { Wishlist, Item, Category } from "@shared/schema";

interface WishlistWithItems extends Wishlist {
  items: Item[];
}

interface AddFromWishlistsDialogProps {
  targetWishlistId: number;
  targetWishlistTitle: string;
  otherWishlists: Wishlist[];
  trigger: React.ReactNode;
}

export function AddFromWishlistsDialog({
  targetWishlistId,
  targetWishlistTitle,
  otherWishlists,
  trigger,
}: AddFromWishlistsDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [browsingWishlistId, setBrowsingWishlistId] = useState<number | null>(null);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<number>>(new Set());

  const { data: browsingWishlist, isLoading: browsingLoading } = useQuery<WishlistWithItems>({
    queryKey: ["/api/wishlists", browsingWishlistId],
    queryFn: async () => {
      const res = await fetch(`/api/wishlists/${browsingWishlistId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch wishlist");
      return res.json();
    },
    enabled: !!browsingWishlistId,
  });

  const copyItemsMutation = useMutation({
    mutationFn: async (itemIds: number[]) => {
      const res = await apiRequest("POST", "/api/items/copy-bulk", { 
        itemIds, 
        targetWishlistId 
      });
      return res.json() as Promise<{ copied: number; items: Item[] }>;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlists", targetWishlistId] });
      toast({ 
        title: "Items added", 
        description: `${data.copied} item${data.copied === 1 ? '' : 's'} added to "${targetWishlistTitle}".` 
      });
      handleClose();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to add items.", variant: "destructive" });
    },
  });

  function handleClose() {
    setOpen(false);
    setBrowsingWishlistId(null);
    setSelectedItemIds(new Set());
  }

  function toggleItem(itemId: number) {
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }

  function selectAll() {
    if (browsingWishlist) {
      setSelectedItemIds(new Set(browsingWishlist.items.map(item => item.id)));
    }
  }

  function deselectAll() {
    setSelectedItemIds(new Set());
  }

  function handleAddSelected() {
    if (selectedItemIds.size === 0) {
      toast({ title: "No items selected", description: "Please select at least one item.", variant: "destructive" });
      return;
    }
    copyItemsMutation.mutate(Array.from(selectedItemIds));
  }

  const hasOtherWishlists = otherWishlists.length > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) handleClose();
      else setOpen(true);
    }}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {browsingWishlistId ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setBrowsingWishlistId(null);
                    setSelectedItemIds(new Set());
                  }}
                  data-testid="button-back-to-wishlist-list"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <span>Select items from {browsingWishlist?.title}</span>
              </div>
            ) : (
              "Add from Your Wishlists"
            )}
          </DialogTitle>
          <DialogDescription>
            {browsingWishlistId 
              ? `Select items to add to "${targetWishlistTitle}"`
              : "Choose a wishlist to browse items from"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 py-4">
          {!browsingWishlistId && (
            <div className="space-y-2">
              {!hasOtherWishlists && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  You don't have any other wishlists to add items from.
                </p>
              )}
              {otherWishlists.map((wishlist) => (
                <Card
                  key={wishlist.id}
                  className="cursor-pointer hover-elevate"
                  onClick={() => setBrowsingWishlistId(wishlist.id)}
                  data-testid={`card-source-wishlist-${wishlist.id}`}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{wishlist.title}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {wishlist.type.replace("_", " ")}
                      </p>
                    </div>
                    <FolderOpen className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {browsingWishlistId && browsingLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}

          {browsingWishlistId && browsingWishlist && (
            <div className="space-y-2">
              {browsingWishlist.items.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  This wishlist has no items.
                </p>
              )}
              {browsingWishlist.items.length > 0 && (
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">
                    {selectedItemIds.size} selected
                  </span>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={selectAll}
                      data-testid="button-select-all"
                    >
                      Select All
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={deselectAll}
                      data-testid="button-deselect-all"
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}
              {browsingWishlist.items.map((item) => (
                <Card
                  key={item.id}
                  className={`cursor-pointer transition-colors ${
                    selectedItemIds.has(item.id) 
                      ? "border-primary bg-primary/5" 
                      : "hover-elevate"
                  }`}
                  onClick={() => toggleItem(item.id)}
                  data-testid={`card-select-item-${item.id}`}
                >
                  <CardContent className="flex items-center gap-3 p-4">
                    <Checkbox
                      checked={selectedItemIds.has(item.id)}
                      onCheckedChange={() => toggleItem(item.id)}
                      data-testid={`checkbox-item-${item.id}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <CategoryBadge category={item.category as Category} />
                        {item.notes && (
                          <span className="text-xs text-muted-foreground truncate">
                            {item.notes}
                          </span>
                        )}
                      </div>
                    </div>
                    {selectedItemIds.has(item.id) && (
                      <Check className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {browsingWishlistId && browsingWishlist && browsingWishlist.items.length > 0 && (
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={handleClose} data-testid="button-cancel-add">
              Cancel
            </Button>
            <Button 
              onClick={handleAddSelected}
              disabled={selectedItemIds.size === 0 || copyItemsMutation.isPending}
              data-testid="button-add-selected"
            >
              {copyItemsMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Add {selectedItemIds.size} Item{selectedItemIds.size !== 1 ? 's' : ''}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
