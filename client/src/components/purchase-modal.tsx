import { useState } from "react";
import { Gift, Package, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import type { GiftingMethod } from "@shared/schema";

interface PurchaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  onConfirm: (giftingMethod: GiftingMethod) => void;
  isLoading?: boolean;
}

export function PurchaseModal({
  open,
  onOpenChange,
  itemName,
  onConfirm,
  isLoading,
}: PurchaseModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<GiftingMethod>("in_person");

  function handleConfirm() {
    onConfirm(selectedMethod);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Mark as Purchased
          </DialogTitle>
          <DialogDescription>
            You're purchasing "{itemName}". This will hide it from other gift-givers.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <p className="text-sm font-medium mb-3">How will you give this gift?</p>
          <RadioGroup
            value={selectedMethod}
            onValueChange={(value) => setSelectedMethod(value as GiftingMethod)}
            className="space-y-3"
          >
            <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover-elevate">
              <RadioGroupItem value="in_person" id="in_person" data-testid="radio-in-person" />
              <Label htmlFor="in_person" className="flex items-center gap-3 cursor-pointer flex-1">
                <Package className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Giving in person</p>
                  <p className="text-sm text-muted-foreground">I'll give this gift directly</p>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover-elevate">
              <RadioGroupItem value="delivery_self" id="delivery_self" data-testid="radio-delivery" />
              <Label htmlFor="delivery_self" className="flex items-center gap-3 cursor-pointer flex-1">
                <Truck className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Handling delivery myself</p>
                  <p className="text-sm text-muted-foreground">I'll arrange shipping</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
            data-testid="button-cancel-purchase"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            className="flex-1"
            disabled={isLoading}
            data-testid="button-confirm-purchase"
          >
            {isLoading ? "Confirming..." : "Confirm Purchase"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
