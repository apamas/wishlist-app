import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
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
  link: z.string().optional(),
  category: z.enum(["product", "experience"]),
  notes: z.string().max(500, "Notes are too long").optional(),
  conditionPreference: z.enum([
    "must_be_new",
    "prefer_new",
    "prefer_secondhand",
    "must_be_secondhand",
  ]).nullable().optional(),
}).superRefine((data, ctx) => {
  if (data.category === "product") {
    if (!data.link || data.link.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Link is required for products",
        path: ["link"],
      });
    } else {
      try {
        new URL(data.link);
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please enter a valid URL",
          path: ["link"],
        });
      }
    }
    if (!data.conditionPreference) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Condition preference is required for products",
        path: ["conditionPreference"],
      });
    }
  } else if (data.category === "experience" && data.link && data.link.trim() !== "") {
    try {
      new URL(data.link);
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid URL",
        path: ["link"],
      });
    }
  }
});

type ItemFormValues = z.infer<typeof itemFormSchema>;

interface ItemFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ItemFormValues) => void;
  item?: Item | null;
  isLoading?: boolean;
}

const categoryOptions = [
  { value: "product", label: "Product" },
  { value: "experience", label: "Experience" },
];

const conditionOptions = [
  { value: "must_be_new", label: "Must be new" },
  { value: "prefer_new", label: "Prefer new (secondhand ok)" },
  { value: "prefer_secondhand", label: "Prefer secondhand" },
  { value: "must_be_secondhand", label: "Must be secondhand" },
];

export function ItemForm({ open, onOpenChange, onSubmit, item, isLoading }: ItemFormProps) {
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      name: item?.name || "",
      link: item?.link || "",
      category: (item?.category as ItemFormValues["category"]) || "product",
      notes: item?.notes || "",
      conditionPreference: (item?.conditionPreference as ItemFormValues["conditionPreference"]) || "prefer_new",
    },
  });

  const watchCategory = form.watch("category");

  function handleSubmit(values: ItemFormValues) {
    const submitValues = {
      ...values,
      conditionPreference: values.category === "experience" ? null : values.conditionPreference,
    };
    onSubmit(submitValues);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
        >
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
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category *</FormLabel>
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
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {watchCategory === "product" ? "Link *" : "Link"}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} data-testid="input-item-link" />
                  </FormControl>
                  <FormDescription>
                    {watchCategory === "product" 
                      ? "Where can someone buy this?" 
                      : "Optional booking or info link"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchCategory === "product" && (
              <FormField
                control={form.control}
                name="conditionPreference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Condition Preference *</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value || "prefer_new"}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-condition-preference">
                          <SelectValue placeholder="Select condition preference" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {conditionOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Let gift-givers know if you're open to secondhand items
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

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
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
