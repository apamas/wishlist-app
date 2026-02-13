import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Gift, Cake, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface PlannerEvent {
  type: "birthday" | "holiday";
  title: string;
  date: string;
  daysUntil: number;
  link: string;
  personId?: string;
  holidayId?: string;
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function daysLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `in ${days} days`;
}

export default function Planner() {
  const { user } = useAuth();

  const { data: events, isLoading } = useQuery<PlannerEvent[]>({
    queryKey: ["/api/planner/events"],
    enabled: !!user,
  });

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <Header />
      <main className="container px-4 py-8 md:px-8 max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="heading-planner">
            Planner
          </h1>
          <p className="text-muted-foreground mt-1">
            Your upcoming gift moments
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" data-testid="planner-loading" />
          </div>
        ) : !events || events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="planner-empty">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-medium mb-2">No upcoming moments</h2>
            <p className="text-muted-foreground max-w-md">
              Add friends or select holidays in your profile to see upcoming gift-giving moments here.
            </p>
            <div className="flex flex-wrap gap-3 mt-6 justify-center">
              <Link href="/friends">
                <Button variant="outline" data-testid="link-add-friends">
                  Add Friends
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" data-testid="link-edit-profile">
                  Edit Profile
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3" data-testid="planner-events-list">
            {events.map((event, index) => {
              const isUrgent = event.daysUntil <= 7;
              const Icon = event.type === "birthday" ? Cake : Gift;

              return (
                <Card key={`${event.type}-${event.title}-${index}`} data-testid={`planner-event-${index}`}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className={`rounded-full p-2.5 shrink-0 ${
                      event.type === "birthday" 
                        ? "bg-primary/10 text-primary" 
                        : "bg-accent text-accent-foreground"
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate" data-testid={`event-title-${index}`}>
                        {event.title}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-muted-foreground">
                          {formatDate(event.date)}
                        </span>
                        <span className={`text-sm font-medium ${
                          isUrgent ? "text-destructive" : "text-muted-foreground"
                        }`} data-testid={`event-days-${index}`}>
                          {daysLabel(event.daysUntil)}
                        </span>
                      </div>
                    </div>

                    <Link href={event.link}>
                      <Button size="sm" variant="outline" data-testid={`event-cta-${index}`}>
                        View wishlist
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
