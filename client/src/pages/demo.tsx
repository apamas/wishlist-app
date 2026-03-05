import { useState } from "react";
import { Gift, Leaf, Users, Calendar, ArrowRight, ExternalLink, Check, Cake, Settings, Star, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";

type DemoTab = "planner" | "wishlist" | "friends";

const MOCK_FRIENDS = [
  {
    id: "1",
    name: "Sarah M.",
    initials: "SM",
    birthday: "Mar 2",
    event: "Birthday",
    eventType: "birthday" as const,
    daysUntil: 2,
    OverlayIcon: Cake,
    overlayColor: "text-rose-500",
  },
  {
    id: "2",
    name: "James K.",
    initials: "JK",
    birthday: "Jun 15",
    event: "Christmas",
    eventType: "holiday" as const,
    daysUntil: 14,
    OverlayIcon: Gift,
    overlayColor: "text-green-600",
  },
  {
    id: "3",
    name: "Priya S.",
    initials: "PS",
    birthday: "Sep 8",
    event: "Diwali",
    eventType: "holiday" as const,
    daysUntil: 28,
    OverlayIcon: Star,
    overlayColor: "text-amber-500",
  },
  {
    id: "4",
    name: "Marcus T.",
    initials: "MT",
    birthday: "May 22",
    event: "Birthday",
    eventType: "birthday" as const,
    daysUntil: 48,
    OverlayIcon: PartyPopper,
    overlayColor: "text-violet-500",
  },
];

interface WishlistItem {
  id: string;
  name: string;
  category: "product" | "experience";
  condition: string | null;
  link: string | null;
  sustainability: "low" | "medium" | "high";
  purchased: boolean;
}

const INITIAL_ITEMS: WishlistItem[] = [
  {
    id: "1",
    name: "Kindle Paperwhite",
    category: "product",
    condition: "Prefer new",
    link: "https://amazon.com",
    sustainability: "medium",
    purchased: false,
  },
  {
    id: "2",
    name: "Pottery Class for Two",
    category: "experience",
    condition: null,
    link: null,
    sustainability: "low",
    purchased: false,
  },
  {
    id: "3",
    name: "Le Creuset Dutch Oven",
    category: "product",
    condition: "Prefer secondhand",
    link: null,
    sustainability: "high",
    purchased: true,
  },
];

function daysLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `in ${days} days`;
}

function daysBadgeClass(days: number): string {
  if (days <= 3) return "bg-orange-500 text-white";
  if (days <= 30) return "bg-blue-500 text-white";
  return "bg-muted text-muted-foreground";
}

function sustainabilityLabel(level: string) {
  switch (level) {
    case "low": return "Low impact";
    case "medium": return "Medium impact";
    case "high": return "High impact";
    default: return level;
  }
}

function sustainabilityColor(level: string) {
  switch (level) {
    case "low": return "text-green-600 dark:text-green-400";
    case "medium": return "text-amber-600 dark:text-amber-400";
    case "high": return "text-red-600 dark:text-red-400";
    default: return "";
  }
}

function PlannerTab() {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Upcoming Moments
      </p>
      {MOCK_FRIENDS.map((friend) => {
        const isUrgent = friend.daysUntil <= 3;
        return (
          <Card
            key={friend.id}
            className={isUrgent ? "border-orange-200 dark:border-orange-900" : ""}
            data-testid={`demo-planner-card-${friend.id}`}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                      {friend.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className={`absolute -bottom-1 -right-1 rounded-full bg-background p-0.5 ${friend.overlayColor}`}>
                    <friend.OverlayIcon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{friend.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {friend.event} · {friend.birthday}
                  </p>
                </div>
                <Badge className={`text-xs font-semibold shrink-0 ${daysBadgeClass(friend.daysUntil)}`}>
                  {daysLabel(friend.daysUntil)}
                </Badge>
                <Button size="icon" variant="ghost" className="shrink-0" data-testid={`demo-gift-btn-${friend.id}`}>
                  <Gift className="h-4 w-4" />
                </Button>
              </div>
              {isUrgent && (
                <Button variant="outline" className="w-full mt-3" data-testid={`demo-view-wishlist-${friend.id}`}>
                  View Wishlist
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function WishlistTab() {
  const [items, setItems] = useState<WishlistItem[]>(INITIAL_ITEMS);

  const togglePurchased = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      )
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        My Wishlist · {items.length} items
      </p>
      {items.map((item) => (
        <Card key={item.id} className={item.purchased ? "opacity-60" : ""} data-testid={`demo-wishlist-item-${item.id}`}>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className={`font-semibold text-sm ${item.purchased ? "line-through" : ""}`}>
                  {item.name}
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge variant="secondary" className="text-xs">
                    {item.category === "product" ? "Product" : "Experience"}
                  </Badge>
                  {item.condition && (
                    <span className="text-xs text-muted-foreground">{item.condition}</span>
                  )}
                </div>
              </div>
              {item.link && (
                <Button size="icon" variant="ghost" className="shrink-0" asChild>
                  <a href={item.link} target="_blank" rel="noopener noreferrer" data-testid={`demo-item-link-${item.id}`}>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${sustainabilityColor(item.sustainability)}`}>
                <Leaf className="h-3.5 w-3.5" />
                {sustainabilityLabel(item.sustainability)}
              </span>
              <Button
                size="sm"
                variant={item.purchased ? "secondary" : "outline"}
                onClick={() => togglePurchased(item.id)}
                data-testid={`demo-purchase-btn-${item.id}`}
              >
                {item.purchased ? (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1" />
                    Purchased
                  </>
                ) : (
                  "Mark as Purchased"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FriendsTab() {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Friends · {MOCK_FRIENDS.length}
      </p>
      {MOCK_FRIENDS.map((friend) => (
        <Card key={friend.id} data-testid={`demo-friend-card-${friend.id}`}>
          <CardContent className="flex items-center gap-3 p-4">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                {friend.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{friend.name}</p>
              <p className="text-xs text-muted-foreground">Birthday: {friend.birthday}</p>
            </div>
            <Button size="sm" variant="outline" data-testid={`demo-friend-wishlist-${friend.id}`}>
              Wishlist
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

const TABS: { id: DemoTab; label: string; icon: typeof Calendar }[] = [
  { id: "planner", label: "Planner", icon: Calendar },
  { id: "wishlist", label: "Wishlist", icon: Gift },
  { id: "friends", label: "Friends", icon: Users },
];

export default function Demo() {
  const [activeTab, setActiveTab] = useState<DemoTab>("planner");

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Demo banner */}
      <div className="bg-blue-600 text-white px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap" data-testid="demo-banner">
        <p className="text-sm font-medium">
          You're viewing a demo — all data is sample data
        </p>
        <Button size="sm" variant="secondary" asChild data-testid="demo-banner-signup">
          <a href="/api/login">Sign up free</a>
        </Button>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-1.5">
              <Gift className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold tracking-tight">Wishlist</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button size="sm" asChild data-testid="demo-header-signup">
              <a href="/api/login">Sign up free</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Tab bar */}
      <div className="border-b bg-background sticky top-14 z-40">
        <div className="container px-4 flex">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              }`}
              data-testid={`demo-tab-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="container px-4 py-6 max-w-lg mx-auto">
        {activeTab === "planner" && <PlannerTab />}
        {activeTab === "wishlist" && <WishlistTab />}
        {activeTab === "friends" && <FriendsTab />}
      </main>

      {/* Local bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-around h-16">
          {[
            { id: "planner" as DemoTab, icon: Calendar, label: "Planner" },
            { id: "wishlist" as DemoTab, icon: Gift, label: "Wishlist" },
            { id: "friends" as DemoTab, icon: Users, label: "Friends" },
            { id: "settings" as DemoTab | "settings", icon: Settings, label: "Settings" },
          ].map((item) => {
            const Icon = item.icon;
            const active = item.id !== "settings" && activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id !== "settings") setActiveTab(item.id as DemoTab);
                }}
                className={`flex flex-col items-center justify-center gap-1 px-3 py-2 transition-colors ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
                data-testid={`demo-bottom-nav-${item.id}`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
import { supabase } from "../lib/lib/supabase";

async function testSignup() {
  const { data, error } = await supabase.auth.signUp({
    email: "testuser@example.com",
    password: "password123"
  });

  console.log("signup result:", data, error);
}

<button onClick={testSignup}>
  Create Supabase Test User
</button>
