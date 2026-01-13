import { ExternalLink, Pencil, Trash2, Gift, CheckCircle } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "@/components/category-badge";
import { SustainabilityBadge } from "@/components/sustainability-badge";
import { SecondHandLinks } from "@/components/secondhand-links";
import type { Item, Category, SustainabilityInsight } from "@shared/schema";

interface ItemCardProps {
  item: Item;
  isOwner?: boolean;
  isPurchased?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onPurchase?: () => void;
  isLoadingInsight?: boolean;
}

export function ItemCard({
  item,
  isOwner = false,
  isPurchased = false,
  onEdit,
  onDelete,
  onPurchase,
  isLoadingInsight = false,
}: ItemCardProps) {
  return (
    <Card className={`transition-opacity ${isPurchased && !isOwner ? "opacity-50" : ""}`} data-testid={`card-item-${item.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-0">
            <h3 className="text-lg font-medium leading-tight truncate" data-testid={`text-item-name-${item.id}`}>
              {item.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={item.category as Category} />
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
              <Button
                variant="ghost"
                size="icon"
                onClick={onEdit}
                data-testid={`button-edit-item-${item.id}`}
              >
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onDelete}
                data-testid={`button-delete-item-${item.id}`}
              >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete</span>
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            data-testid={`link-item-url-${item.id}`}
          >
            View product
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        
        {item.notes && (
          <p className="text-sm text-muted-foreground" data-testid={`text-item-notes-${item.id}`}>
            {item.notes}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {item.brand && <span>Brand: {item.brand}</span>}
          {item.material && item.material !== "unknown" && (
            <span>Material: {item.material}</span>
          )}
          {!item.isNew && <span className="text-green-600 dark:text-green-400">Open to second-hand</span>}
          {item.mustBeNew && <span>Must be new</span>}
        </div>

        <SustainabilityBadge 
          insight={item.sustainabilityInsight as SustainabilityInsight} 
          category={item.category as Category}
          isLoading={isLoadingInsight}
        />

        {!item.mustBeNew && item.category !== "experience" && (
          <div className="pt-2">
            <p className="text-xs text-muted-foreground mb-2">Find it second-hand:</p>
            <SecondHandLinks itemName={item.name} />
          </div>
        )}
      </CardContent>

      {!isOwner && !isPurchased && (
        <CardFooter className="pt-0">
          <Button
            onClick={onPurchase}
            className="w-full gap-2"
            data-testid={`button-purchase-item-${item.id}`}
          >
            <Gift className="h-4 w-4" />
            Mark as Purchased
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
