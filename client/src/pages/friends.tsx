import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Users, UserPlus, Search, Gift, Check, X, Loader2, UserMinus } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { getApiBase } from "@/lib/api";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { useLocation } from "wouter";
import { QueryError } from "@/components/query-error";
import type { User, Friendship } from "@shared/schema";

interface FriendWithId extends User {
  friendshipId: number;
}

interface FriendRequest extends Friendship {
  requester: User;
}

export default function Friends() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const { data: friends = [], isLoading: friendsLoading, isError: friendsError, refetch: refetchFriends } = useQuery<FriendWithId[]>({
    queryKey: ["/api/friends"],
    enabled: !!user,
  });

  const { data: pendingRequests = [], isLoading: requestsLoading, isError: requestsError, refetch: refetchRequests } = useQuery<FriendRequest[]>({
    queryKey: ["/api/friends/requests"],
    enabled: !!user,
  });

  const { data: searchResults = [], isLoading: searchLoading } = useQuery<User[]>({
    queryKey: ["/api/users/search", searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return [];
      const res = await fetch(getApiBase() + `/api/users/search?q=${encodeURIComponent(searchQuery)}`, { credentials: "include" });
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: searchQuery.length >= 2 && !!user,
  });

  const sendRequestMutation = useMutation({
    mutationFn: async (addresseeId: string) => {
      return apiRequest("POST", "/api/friends/request", { addresseeId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      setSearchQuery("");
      toast({ title: "Request sent", description: "Friend request has been sent." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message || "Failed to send request.", variant: "destructive" });
    },
  });

  const acceptRequestMutation = useMutation({
    mutationFn: async (friendshipId: number) => {
      return apiRequest("PATCH", `/api/friends/${friendshipId}/accept`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({ title: "Friend added", description: "You are now friends!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to accept request.", variant: "destructive" });
    },
  });

  const rejectRequestMutation = useMutation({
    mutationFn: async (friendshipId: number) => {
      return apiRequest("PATCH", `/api/friends/${friendshipId}/reject`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({ title: "Request declined", description: "Friend request has been declined." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to reject request.", variant: "destructive" });
    },
  });

  const removeFriendMutation = useMutation({
    mutationFn: async (friendshipId: number) => {
      return apiRequest("DELETE", `/api/friends/${friendshipId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      toast({ title: "Friend removed", description: "Friend has been removed." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/auth"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to remove friend.", variant: "destructive" });
    },
  });

  function getUserDisplayName(u: User) {
    if (u.firstName || u.lastName) {
      return `${u.firstName || ""} ${u.lastName || ""}`.trim();
    }
    return u.email || "User";
  }

  function getUserInitials(u: User) {
    if (u.firstName) return u.firstName[0].toUpperCase();
    if (u.email) return u.email[0].toUpperCase();
    return "U";
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl py-8 px-4 md:px-8">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const friendIds = friends.map(f => f.id);
  const filteredSearchResults = searchResults.filter(u => !friendIds.includes(u.id));

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <Header />
      <main className="container max-w-4xl py-8 px-4 md:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Users className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Friends</h1>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Add Friends
              </CardTitle>
              <CardDescription>Search for friends by email or name</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-users"
                />
              </div>
              
              {searchQuery.length >= 2 && (
                <div className="mt-4 space-y-2">
                  {searchLoading && (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  )}
                  {!searchLoading && filteredSearchResults.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No users found</p>
                  )}
                  {filteredSearchResults.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-3 rounded-md border">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={u.profileImageUrl || undefined} />
                          <AvatarFallback>{getUserInitials(u)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{getUserDisplayName(u)}</p>
                          {u.email && <p className="text-sm text-muted-foreground">{u.email}</p>}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => sendRequestMutation.mutate(u.id)}
                        disabled={sendRequestMutation.isPending}
                        data-testid={`button-add-friend-${u.id}`}
                      >
                        {sendRequestMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <UserPlus className="h-4 w-4" />
                        )}
                        <span className="ml-2">Add</span>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {pendingRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Pending Requests ({pendingRequests.length})</CardTitle>
                <CardDescription>Friend requests waiting for your response</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {pendingRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 rounded-md border">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={request.requester.profileImageUrl || undefined} />
                        <AvatarFallback>{getUserInitials(request.requester)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{getUserDisplayName(request.requester)}</p>
                        {request.requester.email && (
                          <p className="text-sm text-muted-foreground">{request.requester.email}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-green-600 hover:text-green-700 hover:bg-green-100"
                        onClick={() => acceptRequestMutation.mutate(request.id)}
                        disabled={acceptRequestMutation.isPending}
                        data-testid={`button-accept-request-${request.id}`}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-100"
                        onClick={() => rejectRequestMutation.mutate(request.id)}
                        disabled={rejectRequestMutation.isPending}
                        data-testid={`button-reject-request-${request.id}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Your Friends ({friends.length})</CardTitle>
              <CardDescription>View your friends' wishlists</CardDescription>
            </CardHeader>
            <CardContent>
              {friendsLoading && !friendsError && (
                <div className="space-y-2">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              )}
              {friendsError && (
                <QueryError message="Failed to load friends" onRetry={() => refetchFriends()} compact />
              )}
              {!friendsLoading && friends.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No friends yet. Search and add friends above!</p>
                </div>
              )}
              {!friendsLoading && friends.length > 0 && (
                <div className="space-y-2">
                  {friends.map((friend) => (
                    <div
                      key={friend.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`card-friend-${friend.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={friend.profileImageUrl || undefined} />
                          <AvatarFallback>{getUserInitials(friend)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{getUserDisplayName(friend)}</p>
                          {friend.email && <p className="text-sm text-muted-foreground">{friend.email}</p>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setLocation(`/friends/${friend.id}/wishlist`)}
                          data-testid={`button-view-wishlist-${friend.id}`}
                        >
                          <Gift className="h-4 w-4 mr-2" />
                          View Wishlist
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-100"
                          onClick={() => {
                            if (confirm(`Remove ${getUserDisplayName(friend)} from friends?`)) {
                              removeFriendMutation.mutate(friend.friendshipId);
                            }
                          }}
                          disabled={removeFriendMutation.isPending}
                          data-testid={`button-remove-friend-${friend.id}`}
                        >
                          <UserMinus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
