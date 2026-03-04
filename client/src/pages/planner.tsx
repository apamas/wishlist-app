import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Calendar, Gift, ChevronRight, Sparkles, Star, Users, Share2, Cake, Heart, Sun, Moon, Egg, Flower2, TreePine, Flame, CalendarPlus, Contact, type LucideIcon } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { QueryError } from "@/components/query-error";
import type { User } from "@shared/schema";

interface FriendWithId extends User {
  friendshipId: number;
}

const HOLIDAY_ICON_MAP: Record<string, LucideIcon> = {
  "new-year": Sun,
  "valentines": Heart,
  "lunar-new-year": Moon,
  "easter": Egg,
  "mothers-day": Flower2,
  "fathers-day": Gift,
  "eid": Moon,
  "thanksgiving": Gift,
  "diwali": Flame,
  "hanukkah": Flame,
  "christmas": TreePine,
  "kwanzaa": Flame,
};

const HOLIDAY_DATES: Record<string, { month: number; day: number; name: string; iconKey: string }> = {
  "new-year":         { month: 0,  day: 1,  name: "New Year's Day",   iconKey: "new-year" },
  "valentines":       { month: 1,  day: 14, name: "Valentine's Day",  iconKey: "valentines" },
  "lunar-new-year":   { month: 1,  day: 17, name: "Lunar New Year",   iconKey: "lunar-new-year" },
  "easter":           { month: 3,  day: 5,  name: "Easter",           iconKey: "easter" },
  "mothers-day":      { month: 4,  day: 10, name: "Mother's Day",     iconKey: "mothers-day" },
  "fathers-day":      { month: 5,  day: 21, name: "Father's Day",     iconKey: "fathers-day" },
  "eid":              { month: 2,  day: 31, name: "Eid",              iconKey: "eid" },
  "thanksgiving":     { month: 10, day: 27, name: "Thanksgiving",     iconKey: "thanksgiving" },
  "diwali":           { month: 9,  day: 20, name: "Diwali",           iconKey: "diwali" },
  "hanukkah":         { month: 11, day: 14, name: "Hanukkah",         iconKey: "hanukkah" },
  "christmas":        { month: 11, day: 25, name: "Christmas",        iconKey: "christmas" },
  "kwanzaa":          { month: 11, day: 26, name: "Kwanzaa",          iconKey: "kwanzaa" },
};

interface PlannerEvent {
  id: string;
  type: "birthday" | "holiday";
  label: string;
  iconKey: string;
  daysUntil: number;
  date: Date;
  friend: FriendWithId;
}

function getNextOccurrence(month: number, day: number): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let next = new Date(today.getFullYear(), month, day);
  if (next <= today) next = new Date(today.getFullYear() + 1, month, day);
  return next;
}

function getDaysUntil(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(date: Date): string {
  const month = date.toLocaleDateString("en-US", { month: "long" });
  const day = date.getDate();
  return `${month.length > 4 ? date.toLocaleDateString("en-US", { month: "short" }) : month} ${day}`;
}

function getUrgencyStyle(days: number) {
  if (days === 0)  return { badge: "bg-red-500 text-white",    card: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30",       label: "Today!" };
  if (days <= 3)   return { badge: "bg-orange-500 text-white", card: "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/30", label: `${days}d` };
  if (days <= 7)   return { badge: "bg-amber-500 text-white",  card: "border-amber-100 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/20",  label: `${days}d` };
  if (days <= 30)  return { badge: "bg-primary text-primary-foreground", card: "", label: `${days}d` };
  return              { badge: "bg-muted text-muted-foreground", card: "", label: `${days}d` };
}

function getUserInitials(u: User) {
  if (u.firstName) return (u.firstName[0] + (u.lastName?.[0] ?? "")).toUpperCase();
  return (u.email?.[0] ?? "?").toUpperCase();
}

function getUserDisplayName(u: User) {
  if (u.firstName || u.lastName) return `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim();
  return u.email ?? "Friend";
}

function computeEvents(friends: FriendWithId[]): PlannerEvent[] {
  const events: PlannerEvent[] = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const cutoff = new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000);

  for (const friend of friends) {
    if (friend.birthday) {
      const parts = friend.birthday.split("-");
      const month = parseInt(parts[1], 10) - 1;
      const day   = parseInt(parts[2], 10);
      const next  = getNextOccurrence(month, day);
      if (next <= cutoff) {
        events.push({ id: `bday-${friend.id}`, type: "birthday", label: "Birthday", iconKey: "birthday", daysUntil: getDaysUntil(next), date: next, friend });
      }
    }

    if (friend.holidaysJson) {
      try {
        const holidays: string[] = JSON.parse(friend.holidaysJson);
        for (const hId of holidays) {
          const def = HOLIDAY_DATES[hId];
          if (!def) continue;
          const next = getNextOccurrence(def.month, def.day);
          if (next <= cutoff) {
            events.push({ id: `holiday-${friend.id}-${hId}`, type: "holiday", label: def.name, iconKey: def.iconKey, daysUntil: getDaysUntil(next), date: next, friend });
          }
        }
      } catch { /* ignore */ }
    }
  }

  return events.sort((a, b) => a.daysUntil - b.daysUntil);
}

function getEventIcon(iconKey: string): LucideIcon {
  if (iconKey === "birthday") return Cake;
  return HOLIDAY_ICON_MAP[iconKey] ?? Gift;
}

function EventCard({ event, index, onAction, isOwnEvent = false }: { event: PlannerEvent; index: number; onAction: () => void; isOwnEvent?: boolean }) {
  const urgency = getUrgencyStyle(event.daysUntil);
  const name = isOwnEvent ? "You" : getUserDisplayName(event.friend);
  const firstName = isOwnEvent ? "Your" : name.split(" ")[0];
  const ActionIcon = isOwnEvent ? Share2 : Gift;
  const actionTitle = isOwnEvent ? "Share your wishlist" : `View ${name}'s wishlist`;
  const EventIcon = getEventIcon(event.iconKey);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1], delay: index * 0.05 }}
    >
    <Card className={`transition-all ${urgency.card}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-11 w-11 flex-shrink-0">
            <AvatarImage src={event.friend.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
              {getUserInitials(event.friend)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <EventIcon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              {event.label} · {formatDate(event.date)}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Badge className={`text-xs px-2 py-0.5 rounded-full font-semibold ${urgency.badge}`}>
              {event.daysUntil === 0 ? "Today!" : urgency.label}
            </Badge>
            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={onAction} title={actionTitle}>
              <ActionIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {event.daysUntil <= 3 && (
          <div className="mt-3 pt-3 border-t border-border/50">
            <motion.div whileTap={{ scale: 0.98 }}>
            <Button size="sm" className="w-full gap-2 h-8" onClick={onAction}>
              <ActionIcon className="h-3.5 w-3.5" />
              {isOwnEvent ? "Share Your Wishlist" : `View ${firstName}'s Wishlist`}
              <ChevronRight className="h-3.5 w-3.5 ml-auto" />
            </Button>
            </motion.div>
          </div>
        )}
      </CardContent>
    </Card>
    </motion.div>
  );
}

export default function Planner() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: friends = [], isLoading: friendsLoading, isError: friendsError, refetch: refetchFriends } = useQuery<FriendWithId[]>({
    queryKey: ["/api/friends"],
    enabled: !!user,
  });

  const userAsFriend = useMemo<FriendWithId | null>(() => {
    if (!user) return null;
    return { ...user, friendshipId: 0 } as FriendWithId;
  }, [user]);

  const ownEvents = useMemo(() => userAsFriend ? computeEvents([userAsFriend]) : [], [userAsFriend]);
  const hasOwnProfile = !!(user?.birthday || (user?.holidaysJson && JSON.parse(user.holidaysJson || "[]").length > 0));

  const events = useMemo(() => computeEvents(friends), [friends]);
  const upcomingEvents = events.filter(e => e.daysUntil <= 30);
  const laterEvents    = events.filter(e => e.daysUntil > 30);
  const isLoading = authLoading || friendsLoading;

  return (
    <div className="min-h-screen bg-background pb-24 sm:pb-8">
      <Header />
      <main className="container max-w-2xl px-4 py-6 md:px-8 md:py-8 mx-auto">

        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2" data-testid="heading-planner">
            <Calendar className="h-6 w-6 text-primary" />
            Gift Planner
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Upcoming moments to celebrate with yourself and loved ones. </p>
        </div>

        {!isLoading && !hasOwnProfile && (
          <Card className="border-dashed mb-6" data-testid="card-own-profile-prompt">
            <CardContent className="p-4 flex items-center gap-3 flex-wrap">
              <div className="rounded-full bg-muted p-2 shrink-0">
                <Settings className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground flex-1 min-w-0">
                Add your birthday and holidays in Settings so your events appear here.
              </p>
              <Button size="sm" variant="outline" onClick={() => setLocation("/profile")} data-testid="button-go-to-settings">
                Settings
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && ownEvents.length > 0 && (
          <section className="mb-6" data-testid="section-your-upcoming">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Your Upcoming</h2>
            </div>
            <div className="space-y-2.5">
              {ownEvents.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} onAction={() => setLocation("/wishlist")} isOwnEvent />
              ))}
            </div>
          </section>
        )}

        {isLoading && !friendsError && (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <Card key={i}><CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-12 rounded-full" />
                </div>
              </CardContent></Card>
            ))}
          </div>
        )}

        {friendsError && (
          <QueryError message="Couldn't load your planner" onRetry={() => refetchFriends()} />
        )}

        {!isLoading && !friendsError && friends.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-14 text-center">
              <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="text-base font-semibold mb-1">Add friends to see their events</h2>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-5">
                Once your friends set their birthdays and preferred holidays, they'll show up here.
              </p>
              <Button onClick={() => setLocation("/friends")} className="gap-2">
                <Users className="h-4 w-4" />
                Find Friends
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && !friendsError && friends.length > 0 && events.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-14 text-center">
              <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="text-base font-semibold mb-1">No upcoming events yet</h2>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-5">
                Ask your friends to add their birthday and preferred holidays to their profile.
              </p>
              <Button variant="outline" onClick={() => setLocation("/friends")}>View Friends</Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && upcomingEvents.length > 0 && (
          <section className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
              <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Coming Up · Next 30 Days</h2>
            </div>
            <div className="space-y-2.5">
              {upcomingEvents.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} onAction={() => setLocation(`/friends/${e.friend.id}/wishlist`)} />
              ))}
            </div>
          </section>
        )}

        {!isLoading && laterEvents.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Later This Year</h2>
            </div>
            <div className="space-y-2.5">
              {laterEvents.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} onAction={() => setLocation(`/friends/${e.friend.id}/wishlist`)} />
              ))}
            </div>
          </section>
        )}
        {!isLoading && (
          <Card className="mt-8" data-testid="card-import-events">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-primary/10 p-2.5 flex-shrink-0">
                  <CalendarPlus className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold mb-1">Import events automatically</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                    Connect your calendar to automatically add birthdays, holidays, and important events. You can also import birthdays from your contacts.
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      className="gap-1.5"
                      onClick={() => toast({ title: "Coming soon", description: "Calendar integrations coming soon." })}
                      data-testid="button-connect-calendar"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Connect Calendar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      onClick={() => toast({ title: "Coming soon", description: "Contact import coming soon." })}
                      data-testid="button-add-contacts"
                    >
                      <Contact className="h-3.5 w-3.5" />
                      Add from Contacts
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
