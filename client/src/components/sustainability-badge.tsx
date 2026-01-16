import { Leaf, AlertTriangle, Info, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { SustainabilityInsight, Category } from "@shared/schema";

interface SustainabilityBadgeProps {
  insight: SustainabilityInsight | null | undefined;
  category: Category;
  isLoading?: boolean;
}

const impactConfig = {
  low: {
    icon: Leaf,
    label: "Low Impact",
    className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  },
  medium: {
    icon: Info,
    label: "Medium Impact",
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  },
  high: {
    icon: AlertTriangle,
    label: "High Impact",
    className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  },
};

export function SustainabilityBadge({ insight, category, isLoading }: SustainabilityBadgeProps) {
  if (isLoading) {
    return (
      <Badge variant="outline" className="gap-1">
        <Loader2 className="h-3 w-3 animate-spin" />
        Analyzing...
      </Badge>
    );
  }

  if (!insight) {
    return null;
  }

  const config = impactConfig[insight.impactLevel] || impactConfig.medium;
  const Icon = config.icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge 
          variant="outline" 
          className={`gap-1 cursor-help ${config.className}`}
          data-testid="badge-sustainability"
        >
          <Icon className="h-3 w-3" />
          {config.label}
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-xs">
        <div className="space-y-2">
          <p className="text-sm">{insight.explanation}</p>
          {insight.alternatives && insight.alternatives.length > 0 && (
            <div className="text-xs text-muted-foreground">
              <p className="font-medium">Alternatives:</p>
              <ul className="list-disc list-inside">
                {insight.alternatives.map((alt, i) => (
                  <li key={i}>{alt}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
