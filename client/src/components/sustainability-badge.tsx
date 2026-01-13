import { Leaf, AlertCircle, Info, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { SustainabilityInsight, Category } from "@shared/schema";

interface SustainabilityBadgeProps {
  insight: SustainabilityInsight | null;
  category: Category;
  isLoading?: boolean;
}

function getImpactColor(level: string) {
  switch (level) {
    case "low":
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    case "medium":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
    case "high":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function getDefaultInsight(category: Category): SustainabilityInsight {
  switch (category) {
    case "experience":
      return {
        impactLevel: "low",
        explanation: "Experiences typically have a lower environmental impact than physical products.",
      };
    case "secondhand":
      return {
        impactLevel: "low",
        explanation: "Second-hand items extend product lifecycles and reduce demand for new manufacturing.",
      };
    default:
      return {
        impactLevel: "medium",
        explanation: "Physical products have varying environmental impacts depending on materials and manufacturing.",
      };
  }
}

export function SustainabilityBadge({ insight, category, isLoading }: SustainabilityBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const displayInsight = insight || getDefaultInsight(category);

  if (isLoading) {
    return (
      <Badge variant="outline" className="gap-1">
        <Loader2 className="h-3 w-3 animate-spin" />
        Analyzing...
      </Badge>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-auto p-0 hover:bg-transparent"
          data-testid="button-sustainability-toggle"
        >
          <Badge className={`gap-1 ${getImpactColor(displayInsight.impactLevel)}`}>
            <Leaf className="h-3 w-3" />
            {displayInsight.impactLevel.charAt(0).toUpperCase() + displayInsight.impactLevel.slice(1)} Impact
            <Info className="h-3 w-3 ml-1" />
          </Badge>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3 space-y-2">
        <div className="rounded-lg bg-muted/50 p-3 text-sm">
          <p className="text-muted-foreground" data-testid="text-sustainability-explanation">
            {displayInsight.explanation}
          </p>
          {displayInsight.alternatives && displayInsight.alternatives.length > 0 && (
            <div className="mt-3">
              <p className="font-medium text-foreground mb-1">Sustainable alternatives:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                {displayInsight.alternatives.map((alt, i) => (
                  <li key={i}>{alt}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
