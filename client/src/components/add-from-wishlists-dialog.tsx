import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Check, Loader2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiBase } from "@/lib/api";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import type { Wishlist, Item } from "@shared/schema";

interface WishlistWithItems extends Wishlist {
  items: Item[];
}

interface AddFromWishlistsDialogProps {
  targetWishlistId: number;
  targetWishlistTitle: string;
  otherWishlists: Wishlist[];
  trigger: React.ReactNode;
}

const categoryColors: Record<string, string> = {
  product: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  experience: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
};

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
      const res = await fetch(getApiBase() + `/api/wishlists/${browsingWishlistId}`, { credentials: "include" });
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
        setTimeout(() => { window.location.href = "/auth"; }, 500);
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
  const allSelected = browsingWishlist && selectedItemIds.size === browsingWishlist.items.length;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) handleClose();
      else setOpen(true);
    }}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-md sm:max-w-lg p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4">
          {browsingWishlistId ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setBrowsingWishlistId(null);
                  setSelectedItemIds(new Set());
                }}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-muted/50 hover:bg-muted transition-colors"
                data-testid="button-back-to-wishlist-list"
                aria-label="Go back to wishlist list"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
              </button>
              <div>
                <DialogTitle className="text-lg font-semibold">
                  {browsingWishlist?.title || "Loading..."}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Tap items to select
                </p>
              </div>
            </div>
          ) : (
            <>
              <DialogTitle className="text-xl font-semibold">
                Add from wishlists
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Browse your wishlists and pick items to add
              </p>
            </>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto max-h-[60vh] min-h-[200px]">
          {!browsingWishlistId && (
            <div className="px-4 pb-6">
              {!hasOtherWishlists && (
                <div className="text-center py-12 px-4">
                  <p className="text-muted-foreground">
                    No other wishlists yet
                  </p>
                </div>
              )}
              <div className="space-y-2">
                {otherWishlists.map((wishlist) => (
                  <button
                    key={wishlist.id}
                    onClick={() => setBrowsingWishlistId(wishlist.id)}
                    className="w-full flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors text-left group"
                    data-testid={`card-source-wishlist-${wishlist.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{wishlist.title}</p>
                      <p className="text-sm text-muted-foreground capitalize mt-0.5">
                        {wishlist.type.replace("_", " ")}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" strokeWidth={1.75} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {browsingWishlistId && browsingLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" strokeWidth={1.75} />
              <p className="text-sm text-muted-foreground mt-3">Loading items...</p>
            </div>
          )}

          {browsingWishlistId && browsingWishlist && (
            <div className="px-4 pb-4">
              {browsingWishlist.items.length === 0 && (
                <div className="text-center py-12 px-4">
                  <p className="text-muted-foreground">
                    This wishlist is empty
                  </p>
                </div>
              )}
              
              {browsingWishlist.items.length > 0 && (
                <>
                  <div className="flex items-center justify-between py-3 px-1 sticky top-0 bg-background z-10">
                    <span className="text-sm font-medium text-muted-foreground">
                      {selectedItemIds.size} of {browsingWishlist.items.length} selected
                    </span>
                    <button
                      onClick={allSelected ? deselectAll : selectAll}
                      className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                      data-testid={allSelected ? "button-deselect-all" : "button-select-all"}
                    >
                      {allSelected ? "Deselect all" : "Select all"}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {browsingWishlist.items.map((item) => {
                      const isSelected = selectedItemIds.has(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleItem(item.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all ${
                            isSelected 
                              ? "bg-primary/10 ring-2 ring-primary/20" 
                              : "bg-muted/30 hover:bg-muted/50"
                          }`}
                          data-testid={`card-select-item-${item.id}`}
                        >
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                            isSelected 
                              ? "bg-primary border-primary" 
                              : "border-muted-foreground/30"
                          }`}>
                            {isSelected && <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={2.5} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium truncate ${isSelected ? "text-foreground" : "text-foreground/90"}`}>
                              {item.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${categoryColors[item.category] || "bg-muted text-muted-foreground"}`}>
                                {item.category}
                              </span>
                              {item.notes && (
                                <span className="text-xs text-muted-foreground truncate">
                                  {item.notes}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {browsingWishlistId && browsingWishlist && browsingWishlist.items.length > 0 && (
          <div className="px-6 py-4 border-t bg-muted/20">
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={handleClose} 
                className="flex-1"
                data-testid="button-cancel-add"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAddSelected}
                disabled={selectedItemIds.size === 0 || copyItemsMutation.isPending}
                className="flex-1"
                data-testid="button-add-selected"
              >
                {copyItemsMutation.isPending && (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" strokeWidth={1.75} />
                )}
                Add {selectedItemIds.size > 0 ? selectedItemIds.size : ""} item{selectedItemIds.size !== 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
