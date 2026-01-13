import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Item } from "@shared/schema";

const itemFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  link: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  category: z.enum(["product", "experience", "secondhand"]),
  notes: z.string().max(500, "Notes are too long").optional(),
  material: z.enum([
    "plastic",
    "metal",
    "wood",
    "fabric",
    "leather",
    "glass",
    "paper",
    "mixed",
    "other",
    "unknown",
  ]),
  brand: z.string().max(100, "Brand name is too long").optional(),
  isNew: z.boolean(),
  mustBeNew: z.boolean(),
});

type ItemFormValues = z.infer<typeof itemFormSchema>;

interface ItemFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ItemFormValues) => void;
  item?: Item | null;
  isLoading?: boolean;
}

const materialOptions = [
  { value: "unknown", label: "Not sure" },
  { value: "plastic", label: "Plastic" },
  { value: "metal", label: "Metal" },
  { value: "wood", label: "Wood" },
  { value: "fabric", label: "Fabric/Textile" },
  { value: "leather", label: "Leather" },
  { value: "glass", label: "Glass" },
  { value: "paper", label: "Paper/Cardboard" },
  { value: "mixed", label: "Mixed materials" },
  { value: "other", label: "Other" },
];

const categoryOptions = [
  { value: "product", label: "Product" },
  { value: "experience", label: "Experience" },
  { value: "secondhand", label: "Second-hand" },
];

export function ItemForm({ open, onOpenChange, onSubmit, item, isLoading }: ItemFormProps) {
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      name: item?.name || "",
      link: item?.link || "",
      category: (item?.category as ItemFormValues["category"]) || "product",
      notes: item?.notes || "",
      material: (item?.material as ItemFormValues["material"]) || "unknown",
      brand: item?.brand || "",
      isNew: item?.isNew ?? true,
      mustBeNew: item?.mustBeNew ?? false,
    },
  });

  function handleSubmit(values: ItemFormValues) {
    onSubmit(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Edit Item" : "Add New Item"}</DialogTitle>
          <DialogDescription>
            {item ? "Update the details of your wishlist item." : "Add something you'd like to receive."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="What would you like?" {...field} data-testid="input-item-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Link</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} data-testid="input-item-link" />
                  </FormControl>
                  <FormDescription>Optional link to the product page</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-item-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categoryOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Size, color, preferences..."
                      className="min-h-24 resize-none"
                      {...field}
                      data-testid="input-item-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="material"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Material</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-item-material">
                        <SelectValue placeholder="Select material" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {materialOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Helps provide sustainability insights</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand</FormLabel>
                  <FormControl>
                    <Input placeholder="Optional brand name" {...field} data-testid="input-item-brand" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4 rounded-lg border p-4">
              <FormField
                control={form.control}
                name="isNew"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Looking for new</FormLabel>
                      <FormDescription>
                        Is this item expected to be brand new?
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-item-new"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mustBeNew"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Must be new?</FormLabel>
                      <FormDescription>
                        Only accept brand new items
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-item-must-new"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
                data-testid="button-cancel-item"
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading} data-testid="button-save-item">
                {isLoading ? "Saving..." : item ? "Update" : "Add Item"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
