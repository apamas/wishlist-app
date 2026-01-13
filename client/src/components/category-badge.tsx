import { Package, Sparkles, Recycle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Category } from "@shared/schema";

interface CategoryBadgeProps {
  category: Category;
}

const categoryConfig = {
  product: {
    label: "Product",
    icon: Package,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
  experience: {
    label: "Experience",
    icon: Sparkles,
    className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  },
  secondhand: {
    label: "Second-hand",
    icon: Recycle,
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
};

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const config = categoryConfig[category] || categoryConfig.product;
  const Icon = config.icon;

  return (
    <Badge className={`gap-1 ${config.className}`} data-testid={`badge-category-${category}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
