import { AlertCircle, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface QueryErrorProps {
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}

export function QueryError({ message = "Failed to load data", onRetry, compact = false }: QueryErrorProps) {
  const isNetworkError = message.toLowerCase().includes("fetch") || message.toLowerCase().includes("network");
  const Icon = isNetworkError ? WifiOff : AlertCircle;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-lg border border-destructive/20 bg-destructive/5" data-testid="error-compact">
        <Icon className="h-5 w-5 text-destructive flex-shrink-0" />
        <p className="text-sm text-destructive flex-1">{message}</p>
        {onRetry && (
          <Button variant="ghost" size="sm" onClick={onRetry} className="gap-1.5 flex-shrink-0" data-testid="button-retry">
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="border-dashed" data-testid="error-card">
      <CardContent className="py-12 text-center">
        <div className="rounded-full bg-destructive/10 p-4 w-fit mx-auto mb-4">
          <Icon className="h-8 w-8 text-destructive" />
        </div>
        <h2 className="text-base font-semibold mb-1">
          {isNetworkError ? "Connection problem" : "Something went wrong"}
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-5">
          {isNetworkError
            ? "Please check your internet connection and try again."
            : message}
        </p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry} className="gap-2" data-testid="button-retry">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
