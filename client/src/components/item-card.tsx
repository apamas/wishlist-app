import { motion } from "framer-motion";
import { ExternalLink, Pencil, Trash2, Gift, CheckCircle, ShoppingCart, Calendar, Copy } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CategoryBadge } from "@/components/category-badge";
import { SustainabilityBadge } from "@/components/sustainability-badge";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Item, Category, ConditionPreference, SustainabilityInsight, Wishlist } from "@shared/schema";

interface ItemCardProps {
  item: Item;
  isOwner?: boolean;
  isPurchased?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onPurchase?: () => void;
  onCopyTo?: (targetWishlistId: number) => void;
  otherWishlists?: Wishlist[];
  isLoadingInsight?: boolean;
}

const conditionLabels: Record<string, string> = {
  must_be_new: "Must be new",
  prefer_new: "Prefer new",
  prefer_secondhand: "Prefer secondhand",
  must_be_secondhand: "Must be secondhand",
};

export function ItemCard({
  item,
  isOwner = false,
  isPurchased = false,
  onEdit,
  onDelete,
  onPurchase,
  onCopyTo,
  otherWishlists = [],
  isLoadingInsight = false,
}: ItemCardProps) {
  const isProduct = item.category === "product";
  const hasLink = item.link && item.link.trim() !== "";
  const canCopy = isOwner && otherWishlists.length > 0 && onCopyTo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
    >
    <Card className={`transition-opacity ${isPurchased && !isOwner ? "opacity-50" : ""}`} data-testid={`card-item-${item.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-0">
            <h3 className="text-lg font-medium leading-tight truncate" data-testid={`text-item-name-${item.id}`}>
              {item.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={item.category as Category} />
              {isProduct && item.conditionPreference && (
                <Badge variant="outline" className="text-xs">
                  {conditionLabels[item.conditionPreference] || item.conditionPreference}
                </Badge>
              )}
              {isPurchased && isOwner && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                  <CheckCircle className="h-3 w-3" />
                  Fulfilled
                </span>
              )}
            </div>
          </div>
          {isOwner && (
            <div className="flex gap-1 shrink-0">
              {canCopy && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid={`button-copy-item-${item.id}`}
                    >
                      <Copy className="h-4 w-4" />
                      <span className="sr-only">Copy to another wishlist</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {otherWishlists.map((wishlist) => (
                      <DropdownMenuItem
                        key={wishlist.id}
                        onClick={() => onCopyTo(wishlist.id)}
                        data-testid={`menuitem-copy-to-${wishlist.id}`}
                      >
                        Copy to {wishlist.title}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <motion.div whileTap={{ scale: 0.97 }}>
              <Button
                variant="ghost"
                size="icon"
                onClick={onEdit}
                data-testid={`button-edit-item-${item.id}`}
              >
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Button>
              </motion.div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <motion.div whileTap={{ scale: 0.97 }}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                    data-testid={`button-delete-item-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                  </motion.div>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete permanently?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete "{item.name}" from your wishlist. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={onDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      data-testid={`button-confirm-delete-item-${item.id}`}
                    >
                      Delete permanently
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {item.notes && (
          <p className="text-sm text-muted-foreground" data-testid={`text-item-notes-${item.id}`}>
            {item.notes}
          </p>
        )}

        <SustainabilityBadge 
          insight={item.sustainabilityInsight as SustainabilityInsight} 
          category={item.category as Category}
          isLoading={isLoadingInsight}
        />

        {hasLink && (
          <Button
            variant="default"
            size="sm"
            className="gap-2"
            asChild
            data-testid={`button-buy-item-${item.id}`}
          >
            <a href={item.link!} target="_blank" rel="noopener noreferrer">
              {isProduct ? (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  Buy
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4" />
                  Book
                </>
              )}
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
        )}
      </CardContent>

      {!isOwner && !isPurchased && (
        <CardFooter className="pt-0">
          <motion.div whileTap={{ scale: 0.98 }} className="w-full">
          <Button
            onClick={onPurchase}
            variant="outline"
            className="w-full gap-2"
            data-testid={`button-purchase-item-${item.id}`}
          >
            <Gift className="h-4 w-4" />
            Mark as Purchased
          </Button>
          </motion.div>
        </CardFooter>
      )}
    </Card>
    </motion.div>
  );
}
