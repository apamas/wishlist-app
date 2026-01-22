import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ShareIcon } from "@/components/icons/share-icon";
import type { Wishlist } from "@shared/schema";

interface ShareAllWishlistsDialogProps {
  wishlists: Wishlist[];
}

export function ShareAllWishlistsDialog({ wishlists }: ShareAllWishlistsDialogProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const { toast } = useToast();

  const wishlistsWithTokens = wishlists.filter(w => w.shareToken);

  async function handleCopy(wishlist: Wishlist) {
    if (!wishlist.shareToken) return;
    const shareUrl = `${window.location.origin}/shared/${wishlist.shareToken}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(wishlist.id);
      toast({
        title: "Link copied!",
        description: `Share link for "${wishlist.title}" copied.`,
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy the link manually.",
        variant: "destructive",
      });
    }
  }

  async function handleCopyAll() {
    const allLinks = wishlistsWithTokens
      .map(w => `${w.title}: ${window.location.origin}/shared/${w.shareToken}`)
      .join("\n");
    
    try {
      await navigator.clipboard.writeText(allLinks);
      toast({
        title: "All links copied!",
        description: "Share links for all wishlists have been copied.",
      });
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy the links manually.",
        variant: "destructive",
      });
    }
  }

  if (wishlistsWithTokens.length === 0) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2" data-testid="button-share-all-wishlists">
          <ShareIcon className="h-4 w-4" />
          Share All Wishlists
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share All Wishlists</DialogTitle>
          <DialogDescription>
            Share links for all your wishlists. Friends and family can view and mark items as purchased.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {wishlistsWithTokens.map((wishlist) => (
            <div key={wishlist.id} className="space-y-1.5">
              <label className="text-sm font-medium">{wishlist.title}</label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={`${window.location.origin}/shared/${wishlist.shareToken}`}
                  className="font-mono text-xs"
                  data-testid={`input-share-url-${wishlist.id}`}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => handleCopy(wishlist)}
                  data-testid={`button-copy-share-url-${wishlist.id}`}
                >
                  {copiedId === wishlist.id ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span className="sr-only">Copy link for {wishlist.title}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
        {wishlistsWithTokens.length > 1 && (
          <div className="pt-2 border-t">
            <Button 
              onClick={handleCopyAll} 
              className="w-full gap-2"
              data-testid="button-copy-all-links"
            >
              <Copy className="h-4 w-4" />
              Copy All Links
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
