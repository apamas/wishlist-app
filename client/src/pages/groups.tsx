import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Users2, Plus, ArrowLeft, Copy, Check, Trash2,
  Gift, Shuffle, Lock, ChevronRight, Link as LinkIcon,
  Package, Clock
} from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { QueryError } from "@/components/query-error";
import { useRoute } from "wouter";
import type { GiftGroup, GroupItem, User } from "@shared/schema";

type Screen = "home" | "create-join" | "detail" | "assignment" | "white-elephant" | "shared-list";

interface GroupWithCount extends GiftGroup {
  memberCount: number;
}

interface GroupDetail extends GiftGroup {
  members: Array<{ id: number; groupId: number; userId: string; joinedAt: string; user: User }>;
}

interface MatchData {
  match: { id: number; groupId: number; giverId: string; receiverId: string };
  receiver: User;
  items: GroupItem[];
  claims: Array<{ id: number; groupItemId: number; claimerId: string; claimedAt: string }>;
}

function getUserInitials(u: User) {
  if (u.firstName) return (u.firstName[0] + (u.lastName?.[0] ?? "")).toUpperCase();
  return (u.email?.[0] ?? "?").toUpperCase();
}

function getUserDisplayName(u: User) {
  if (u.firstName || u.lastName) return `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim();
  return u.email ?? "User";
}

export default function Groups() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, routeParams] = useRoute("/groups/:id");
  const [screen, setScreen] = useState<Screen>(routeParams?.id ? "detail" : "home");
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(routeParams?.id ? parseInt(routeParams.id) : null);

  const navigateTo = useCallback((s: Screen, groupId?: number) => {
    if (groupId !== undefined) setSelectedGroupId(groupId);
    setScreen(s);
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24 sm:pb-8">
      <Header />
      <main className="container max-w-2xl px-4 py-6 md:px-8 md:py-8 mx-auto">
        {screen === "home" && <GroupsHome onNavigate={navigateTo} />}
        {screen === "create-join" && <CreateJoin onNavigate={navigateTo} />}
        {screen === "detail" && selectedGroupId && <GroupDetailScreen groupId={selectedGroupId} onNavigate={navigateTo} userId={user?.id ?? ""} />}
        {screen === "assignment" && selectedGroupId && <AssignmentScreen groupId={selectedGroupId} onNavigate={navigateTo} userId={user?.id ?? ""} />}
        {screen === "white-elephant" && <ComingSoonScreen title="White Elephant" subtitle="Group gifting without the chaos — coming soon." onBack={() => navigateTo("home")} />}
        {screen === "shared-list" && <ComingSoonScreen title="Shared List" subtitle="Collaborative wishlists for any occasion — coming soon." onBack={() => navigateTo("home")} />}
      </main>
    </div>
  );
}

function GroupsHome({ onNavigate }: { onNavigate: (s: Screen, id?: number) => void }) {
  const { data: groups = [], isLoading, isError, refetch } = useQuery<GroupWithCount[]>({ queryKey: ["/api/groups"] });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2" data-testid="heading-groups">
          <Users2 className="h-6 w-6 text-primary" />
          Groups
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Gift exchange games with friends</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card className="hover-elevate cursor-pointer" onClick={() => onNavigate("create-join")} data-testid="tile-secret-santa">
          <CardContent className="p-4 text-center">
            <div className="rounded-full bg-primary/10 p-3 w-fit mx-auto mb-2">
              <Gift className="h-5 w-5 text-primary" />
            </div>
            <p className="font-semibold text-sm">Secret Santa</p>
            <p className="text-xs text-muted-foreground mt-0.5">Create or join</p>
          </CardContent>
        </Card>

        <Card className="opacity-60 cursor-default" onClick={() => onNavigate("white-elephant")} data-testid="tile-white-elephant">
          <CardContent className="p-4 text-center">
            <div className="rounded-full bg-muted p-3 w-fit mx-auto mb-2">
              <Package className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-semibold text-sm">White Elephant</p>
            <Badge className="mt-1 text-xs bg-muted text-muted-foreground no-default-hover-elevate no-default-active-elevate">Soon</Badge>
          </CardContent>
        </Card>

        <Card className="opacity-60 cursor-default" onClick={() => onNavigate("shared-list")} data-testid="tile-shared-list">
          <CardContent className="p-4 text-center">
            <div className="rounded-full bg-muted p-3 w-fit mx-auto mb-2">
              <Users2 className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-semibold text-sm">Shared List</p>
            <Badge className="mt-1 text-xs bg-muted text-muted-foreground no-default-hover-elevate no-default-active-elevate">Soon</Badge>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Your Groups</h2>
      </div>

      {isLoading && !isError && (
        <div className="space-y-3">
          {[1, 2].map(i => (
            <Card key={i}><CardContent className="p-4"><div className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-20" /></div></div></CardContent></Card>
          ))}
        </div>
      )}

      {isError && (
        <QueryError message="Couldn't load groups" onRetry={() => refetch()} />
      )}

      {!isLoading && !isError && groups.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
              <Users2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-base font-semibold mb-1">No groups yet</h2>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-5">
              Create a Secret Santa group or join one with an invite code.
            </p>
            <Button onClick={() => onNavigate("create-join")} className="gap-2" data-testid="button-create-first-group">
              <Plus className="h-4 w-4" />
              Get Started
            </Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && groups.length > 0 && (
        <div className="space-y-2.5">
          {groups.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, delay: i * 0.05 }}>
              <Card className="hover-elevate cursor-pointer" onClick={() => onNavigate("detail", g.id)} data-testid={`card-group-${g.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-primary/10 p-2.5 shrink-0">
                      <Gift className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{g.name}</p>
                      <p className="text-xs text-muted-foreground">{g.memberCount} member{g.memberCount !== 1 ? "s" : ""}{g.budget ? ` · ${g.budget}` : ""}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {!isLoading && groups.length > 0 && (
        <div className="fixed bottom-20 right-4 sm:bottom-8 z-40">
          <Button size="icon" className="h-12 w-12 rounded-full shadow-lg" onClick={() => onNavigate("create-join")} data-testid="button-fab-create">
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      )}
    </motion.div>
  );
}

function CreateJoin({ onNavigate }: { onNavigate: (s: Screen, id?: number) => void }) {
  const { toast } = useToast();
  const [tab, setTab] = useState<"create" | "join">("create");
  const [name, setName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/groups", { name, eventDate: eventDate || undefined, budget: budget || undefined, notes: notes || undefined });
      return res.json();
    },
    onSuccess: (group: GiftGroup) => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      toast({ title: "Group created", description: `Invite code: ${group.inviteCode}` });
      onNavigate("detail", group.id);
    },
    onError: () => toast({ title: "Failed to create group", variant: "destructive" }),
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/groups/join", { inviteCode: inviteCode.toUpperCase() });
      return res.json();
    },
    onSuccess: (group: GiftGroup) => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      toast({ title: "Joined group", description: group.name });
      onNavigate("detail", group.id);
    },
    onError: () => toast({ title: "Failed to join group", description: "Check the invite code and try again.", variant: "destructive" }),
  });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <Button variant="ghost" size="sm" onClick={() => onNavigate("home")} className="mb-4 gap-1" data-testid="button-back-home">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <h1 className="text-xl font-bold tracking-tight mb-4">Secret Santa</h1>

      <div className="flex gap-2 mb-6">
        <Button variant={tab === "create" ? "default" : "outline"} size="sm" onClick={() => setTab("create")} data-testid="tab-create">
          Create Group
        </Button>
        <Button variant={tab === "join" ? "default" : "outline"} size="sm" onClick={() => setTab("join")} data-testid="tab-join">
          Join with Code
        </Button>
      </div>

      {tab === "create" && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div>
              <Label htmlFor="group-name">Group Name</Label>
              <Input id="group-name" placeholder="Family Christmas" value={name} onChange={e => setName(e.target.value)} data-testid="input-group-name" />
            </div>
            <div>
              <Label htmlFor="event-date">Event Date (optional)</Label>
              <Input id="event-date" type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} data-testid="input-event-date" />
            </div>
            <div>
              <Label htmlFor="budget">Budget (optional)</Label>
              <Input id="budget" placeholder="$30" value={budget} onChange={e => setBudget(e.target.value)} data-testid="input-budget" />
            </div>
            <div>
              <Label htmlFor="notes">Notes / Rules (optional)</Label>
              <Textarea id="notes" placeholder="No gag gifts please..." value={notes} onChange={e => setNotes(e.target.value)} data-testid="input-notes" />
            </div>
            <Button className="w-full gap-2" onClick={() => createMutation.mutate()} disabled={!name.trim() || createMutation.isPending} data-testid="button-create-group">
              {createMutation.isPending ? <Clock className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Create Group
            </Button>
          </CardContent>
        </Card>
      )}

      {tab === "join" && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div>
              <Label htmlFor="invite-code">Invite Code</Label>
              <Input id="invite-code" placeholder="ABC123" value={inviteCode} onChange={e => setInviteCode(e.target.value.toUpperCase())} maxLength={6} className="text-center tracking-widest font-mono text-lg" data-testid="input-invite-code" />
            </div>
            <Button className="w-full gap-2" onClick={() => joinMutation.mutate()} disabled={inviteCode.length !== 6 || joinMutation.isPending} data-testid="button-join-group">
              {joinMutation.isPending ? <Clock className="h-4 w-4 animate-spin" /> : <Users2 className="h-4 w-4" />}
              Join Group
            </Button>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

function GroupDetailScreen({ groupId, onNavigate, userId }: { groupId: number; onNavigate: (s: Screen, id?: number) => void; userId: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemLink, setNewItemLink] = useState("");
  const [newItemNotes, setNewItemNotes] = useState("");

  const { data: group, isLoading: groupLoading, isError: groupError, refetch: refetchGroup } = useQuery<GroupDetail>({ queryKey: ["/api/groups", groupId] });
  const { data: myItems = [], isLoading: itemsLoading } = useQuery<GroupItem[]>({ queryKey: ["/api/groups", groupId, "items", userId] });

  const isOwner = group?.ownerId === userId;
  const memberCount = group?.members?.length ?? 0;

  const copyCode = useCallback(() => {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied!", description: "Invite code copied to clipboard" });
  }, [group, toast]);

  const addItemMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/groups/${groupId}/items`, { name: newItemName, link: newItemLink || undefined, notes: newItemNotes || undefined, category: "product" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId, "items", userId] });
      setNewItemName("");
      setNewItemLink("");
      setNewItemNotes("");
    },
    onError: () => toast({ title: "Failed to add item", variant: "destructive" }),
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      await apiRequest("DELETE", `/api/groups/${groupId}/items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId, "items", userId] });
    },
    onError: () => toast({ title: "Failed to delete item", variant: "destructive" }),
  });

  const matchesMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/groups/${groupId}/matches`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId] });
      toast({ title: "Matches generated!", description: "Everyone can now see their assignment." });
    },
    onError: () => toast({ title: "Failed to generate matches", variant: "destructive" }),
  });

  if (groupLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (groupError) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => onNavigate("home")} className="gap-2" data-testid="button-back-from-error">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <QueryError message="Couldn't load group" onRetry={() => refetchGroup()} />
      </div>
    );
  }

  if (!groupLoading && !group) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => onNavigate("home")} className="gap-2" data-testid="button-back-from-not-found">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <QueryError message="This group may have been deleted" />
      </div>
    );
  }

  if (!group) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <Button variant="ghost" size="sm" onClick={() => onNavigate("home")} className="mb-4 gap-1" data-testid="button-back-groups">
        <ArrowLeft className="h-4 w-4" /> Groups
      </Button>

      <h1 className="text-xl font-bold tracking-tight mb-1" data-testid="text-group-name">{group.name}</h1>
      {group.budget && <p className="text-sm text-muted-foreground mb-1">Budget: {group.budget}</p>}
      {group.eventDate && <p className="text-sm text-muted-foreground mb-1">Date: {group.eventDate}</p>}
      {group.notes && <p className="text-sm text-muted-foreground mb-4">{group.notes}</p>}

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Invite Code</p>
              <p className="text-2xl font-mono font-bold tracking-widest" data-testid="text-invite-code">{group.inviteCode}</p>
            </div>
            <Button size="icon" variant="outline" onClick={copyCode} data-testid="button-copy-code">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="mb-6">
        <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Members ({memberCount})</h2>
        <div className="flex flex-wrap gap-3">
          {group.members.map(m => (
            <div key={m.userId} className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={m.user.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                  {getUserInitials(m.user)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{getUserDisplayName(m.user)}</span>
              {m.userId === group.ownerId && <Badge className="text-xs bg-muted text-muted-foreground no-default-hover-elevate no-default-active-elevate">Owner</Badge>}
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">My Wishlist for this Group</h2>
        {itemsLoading ? (
          <div className="space-y-2">{[1, 2].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : (
          <>
            {myItems.length > 0 && (
              <div className="space-y-2 mb-3">
                {myItems.map(item => (
                  <Card key={item.id}>
                    <CardContent className="p-3 flex items-center gap-3">
                      <Gift className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        {item.link && <p className="text-xs text-muted-foreground truncate">{item.link}</p>}
                      </div>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={() => deleteItemMutation.mutate(item.id)} data-testid={`button-delete-item-${item.id}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card className="border-dashed">
              <CardContent className="p-3 space-y-2">
                <Input placeholder="Item name" value={newItemName} onChange={e => setNewItemName(e.target.value)} data-testid="input-item-name" />
                <div className="flex gap-2">
                  <Input placeholder="Link (optional)" value={newItemLink} onChange={e => setNewItemLink(e.target.value)} className="flex-1" data-testid="input-item-link" />
                  <Button size="sm" disabled={!newItemName.trim() || addItemMutation.isPending} onClick={() => addItemMutation.mutate()} data-testid="button-add-item">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Input placeholder="Notes (optional)" value={newItemNotes} onChange={e => setNewItemNotes(e.target.value)} data-testid="input-item-notes" />
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {!group.matchesGenerated && isOwner && (
        <Button className="w-full gap-2 mb-3" disabled={memberCount < 2 || matchesMutation.isPending} onClick={() => matchesMutation.mutate()} data-testid="button-generate-matches">
          {matchesMutation.isPending ? <Clock className="h-4 w-4 animate-spin" /> : <Shuffle className="h-4 w-4" />}
          Generate Matches {memberCount < 2 ? "(need 2+ members)" : ""}
        </Button>
      )}

      {!group.matchesGenerated && !isOwner && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Lock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Waiting for the group owner to generate matches</p>
          </CardContent>
        </Card>
      )}

      {group.matchesGenerated && (
        <motion.div whileTap={{ scale: 0.98 }}>
          <Button className="w-full gap-2" onClick={() => onNavigate("assignment", groupId)} data-testid="button-view-assignment">
            <Gift className="h-4 w-4" />
            View My Assignment
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}

function AssignmentScreen({ groupId, onNavigate, userId }: { groupId: number; onNavigate: (s: Screen, id?: number) => void; userId: string }) {
  const { toast } = useToast();
  const { data, isLoading } = useQuery<MatchData>({ queryKey: ["/api/groups", groupId, "my-match"] });

  const claimMutation = useMutation({
    mutationFn: async (itemId: number) => {
      const res = await apiRequest("POST", `/api/groups/${groupId}/items/${itemId}/claim`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId, "my-match"] });
      toast({ title: "Item claimed!" });
    },
    onError: () => toast({ title: "Failed to claim item", variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!data || !data.receiver) {
    return (
      <div>
        <Button variant="ghost" size="sm" onClick={() => onNavigate("detail", groupId)} className="mb-4 gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <p className="text-muted-foreground">No assignment found.</p>
      </div>
    );
  }

  const receiverName = getUserDisplayName(data.receiver);
  const claimedItemIds = data.claims.filter(c => c.claimerId === userId).map(c => c.groupItemId);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <Button variant="ghost" size="sm" onClick={() => onNavigate("detail", groupId)} className="mb-4 gap-1" data-testid="button-back-detail">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <Card className="mb-6">
        <CardContent className="p-6 text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">You're gifting to</p>
          <Avatar className="h-16 w-16 mx-auto mb-3">
            <AvatarImage src={data.receiver.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
              {getUserInitials(data.receiver)}
            </AvatarFallback>
          </Avatar>
          <p className="text-xl font-bold" data-testid="text-receiver-name">{receiverName}</p>
        </CardContent>
      </Card>

      <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Their Wishlist</h2>

      {data.items.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Gift className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">They haven't added any items yet</p>
          </CardContent>
        </Card>
      )}

      {data.items.length > 0 && (
        <div className="space-y-2.5">
          {data.items.map(item => {
            const isClaimed = claimedItemIds.includes(item.id);
            const isClaimedByAnyone = data.claims.some(c => c.groupItemId === item.id);
            return (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{item.name}</p>
                      {item.link && (
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-0.5">
                          <LinkIcon className="h-3 w-3" /> View link
                        </a>
                      )}
                      {item.notes && <p className="text-xs text-muted-foreground mt-1">{item.notes}</p>}
                    </div>
                    <div className="shrink-0">
                      {isClaimed ? (
                        <Badge className="gap-1 bg-primary/10 text-primary no-default-hover-elevate no-default-active-elevate">
                          <Check className="h-3 w-3" /> Claimed
                        </Badge>
                      ) : isClaimedByAnyone ? (
                        <Badge className="bg-muted text-muted-foreground no-default-hover-elevate no-default-active-elevate">Taken</Badge>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => claimMutation.mutate(item.id)} disabled={claimMutation.isPending} data-testid={`button-claim-${item.id}`}>
                          I'm getting this
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

function ComingSoonScreen({ title, subtitle, onBack }: { title: string; subtitle: string; onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <Button variant="ghost" size="sm" onClick={onBack} className="mb-4 gap-1" data-testid="button-back-coming-soon">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>
      <Card>
        <CardContent className="py-16 text-center">
          <div className="rounded-full bg-muted p-4 w-fit mx-auto mb-4">
            <Package className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-bold mb-2">{title}</h2>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">{subtitle}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
