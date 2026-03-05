import { 
  wishlists, items, purchases, friendships, users, people,
  giftGroups, groupMembers, groupItems, groupMatches, groupItemClaims,
  type Wishlist, type InsertWishlist,
  type Item, type InsertItem,
  type Purchase, type InsertPurchase,
  type SustainabilityInsight,
  type Friendship, type InsertFriendship,
  type User, type Person, type InsertPerson,
  type GiftGroup, type GroupMember, type GroupItem, type GroupMatch, type GroupItemClaim
} from "@shared/schema";
import { db } from "./db";
import { eq, and, inArray, or, ilike, ne } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  getWishlistsByUserId(userId: string): Promise<Wishlist[]>;
  getWishlistById(id: number): Promise<Wishlist | undefined>;
  getWishlistByShareToken(shareToken: string): Promise<Wishlist | undefined>;
  createWishlist(data: InsertWishlist): Promise<Wishlist>;
  updateWishlist(id: number, data: Partial<InsertWishlist>): Promise<Wishlist | undefined>;
  deleteWishlist(id: number): Promise<void>;
  
  getItemsByWishlistId(wishlistId: number): Promise<Item[]>;
  getItemById(id: number): Promise<Item | undefined>;
  createItem(data: InsertItem): Promise<Item>;
  updateItem(id: number, data: Partial<InsertItem>): Promise<Item | undefined>;
  deleteItem(id: number): Promise<void>;
  updateItemSustainabilityInsight(id: number, insight: SustainabilityInsight): Promise<Item | undefined>;
  
  getPurchasesByItemIds(itemIds: number[]): Promise<Purchase[]>;
  getPurchaseByItemId(itemId: number): Promise<Purchase | undefined>;
  createPurchase(data: InsertPurchase): Promise<Purchase>;

  searchUsers(query: string, excludeUserId: string): Promise<User[]>;
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(data: { id: string; email?: string | null }): Promise<User>;
  migrateUserId(oldId: string, newId: string): Promise<User>;
  updateUserProfile(userId: string, data: { firstName?: string; lastName?: string; email?: string; phone?: string; birthday?: string; holidaysJson?: string; profileImageUrl?: string }): Promise<User | undefined>;
  
  createFriendship(data: InsertFriendship): Promise<Friendship>;
  getFriendship(userId1: string, userId2: string): Promise<Friendship | undefined>;
  updateFriendshipStatus(id: number, status: string): Promise<Friendship | undefined>;
  deleteFriendship(id: number): Promise<void>;
  getPendingFriendRequests(userId: string): Promise<Array<Friendship & { requester: User }>>;
  getAcceptedFriends(userId: string): Promise<Array<User & { friendshipId: number }>>;
  
  getPeopleByUserId(userId: string): Promise<Person[]>;
  createPerson(data: Omit<InsertPerson, "id" | "createdAt" | "updatedAt">): Promise<Person>;
  updateUserOnboarding(userId: string, data: { holidaysJson?: string; onboardingCompleted?: boolean }): Promise<User | undefined>;

  createGiftGroup(data: { name: string; ownerId: string; budget?: string; eventDate?: string; notes?: string }): Promise<GiftGroup>;
  getGiftGroupByInviteCode(code: string): Promise<GiftGroup | undefined>;
  getGiftGroupById(id: number): Promise<GiftGroup | undefined>;
  getGroupsByUserId(userId: string): Promise<GiftGroup[]>;

  addGroupMember(groupId: number, userId: string): Promise<GroupMember>;
  getGroupMembers(groupId: number): Promise<Array<GroupMember & { user: User }>>;
  isGroupMember(groupId: number, userId: string): Promise<boolean>;

  createGroupItem(data: { groupId: number; userId: string; name: string; link?: string; category: string; notes?: string; conditionPreference?: string }): Promise<GroupItem>;
  getGroupItemsByGroupAndUser(groupId: number, userId: string): Promise<GroupItem[]>;
  deleteGroupItem(id: number): Promise<void>;

  generateMatches(groupId: number, memberIds: string[]): Promise<GroupMatch[]>;
  getMatchForGiver(groupId: number, giverId: string): Promise<GroupMatch | undefined>;

  claimGroupItem(groupItemId: number, claimerId: string): Promise<GroupItemClaim>;
  getClaimsByGroupId(groupId: number): Promise<GroupItemClaim[]>;
}

function generateShareToken(): string {
  return randomBytes(16).toString("hex");
}

class DatabaseStorage implements IStorage {
  async getWishlistsByUserId(userId: string): Promise<Wishlist[]> {
    return db.select().from(wishlists).where(eq(wishlists.userId, userId));
  }

  async getWishlistById(id: number): Promise<Wishlist | undefined> {
    const [wishlist] = await db.select().from(wishlists).where(eq(wishlists.id, id));
    return wishlist;
  }

  async getWishlistByShareToken(shareToken: string): Promise<Wishlist | undefined> {
    const [wishlist] = await db.select().from(wishlists).where(eq(wishlists.shareToken, shareToken));
    return wishlist;
  }

  async createWishlist(data: InsertWishlist): Promise<Wishlist> {
    let attempts = 0;
    while (attempts < 5) {
      try {
        const shareToken = generateShareToken();
        const [wishlist] = await db.insert(wishlists).values({
          userId: data.userId,
          title: data.title,
          type: data.type || "general",
          shareToken,
        }).returning();
        return wishlist;
      } catch (error: any) {
        if (error.code === "23505" && error.constraint?.includes("share_token")) {
          attempts++;
          continue;
        }
        throw error;
      }
    }
    throw new Error("Failed to generate unique share token after 5 attempts");
  }

  async updateWishlist(id: number, data: Partial<InsertWishlist>): Promise<Wishlist | undefined> {
    const [wishlist] = await db.update(wishlists).set(data).where(eq(wishlists.id, id)).returning();
    return wishlist;
  }

  async deleteWishlist(id: number): Promise<void> {
    const wishlistItems = await this.getItemsByWishlistId(id);
    for (const item of wishlistItems) {
      await this.deleteItem(item.id);
    }
    await db.delete(wishlists).where(eq(wishlists.id, id));
  }

  async getItemsByWishlistId(wishlistId: number): Promise<Item[]> {
    return db.select().from(items).where(eq(items.wishlistId, wishlistId));
  }

  async getItemById(id: number): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.id, id));
    return item;
  }

  async createItem(data: InsertItem): Promise<Item> {
    const [item] = await db.insert(items).values(data).returning();
    return item;
  }

  async updateItem(id: number, data: Partial<InsertItem>): Promise<Item | undefined> {
    const [item] = await db.update(items).set(data).where(eq(items.id, id)).returning();
    return item;
  }

  async deleteItem(id: number): Promise<void> {
    await db.delete(purchases).where(eq(purchases.itemId, id));
    await db.delete(items).where(eq(items.id, id));
  }

  async updateItemSustainabilityInsight(id: number, insight: SustainabilityInsight): Promise<Item | undefined> {
    const [item] = await db.update(items)
      .set({ sustainabilityInsight: insight })
      .where(eq(items.id, id))
      .returning();
    return item;
  }

  async getPurchasesByItemIds(itemIds: number[]): Promise<Purchase[]> {
    if (itemIds.length === 0) return [];
    return db.select().from(purchases).where(inArray(purchases.itemId, itemIds));
  }

  async getPurchaseByItemId(itemId: number): Promise<Purchase | undefined> {
    const [purchase] = await db.select().from(purchases).where(eq(purchases.itemId, itemId));
    return purchase;
  }

  async createPurchase(data: InsertPurchase): Promise<Purchase> {
    const [purchase] = await db.insert(purchases).values(data).returning();
    return purchase;
  }

  async searchUsers(query: string, excludeUserId: string): Promise<User[]> {
    const searchPattern = `%${query}%`;
    return db.select().from(users)
      .where(and(
        ne(users.id, excludeUserId),
        or(
          ilike(users.email, searchPattern),
          ilike(users.firstName, searchPattern),
          ilike(users.lastName, searchPattern),
          ilike(users.phone, searchPattern)
        )
      ))
      .limit(10);
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async migrateUserId(oldId: string, newId: string): Promise<User> {
    await db.update(wishlists).set({ userId: newId }).where(eq(wishlists.userId, oldId));
    await db.update(friendships).set({ requesterId: newId }).where(eq(friendships.requesterId, oldId));
    await db.update(friendships).set({ addresseeId: newId }).where(eq(friendships.addresseeId, oldId));
    await db.update(people).set({ userId: newId }).where(eq(people.userId, oldId));
    await db.update(giftGroups).set({ ownerId: newId }).where(eq(giftGroups.ownerId, oldId));
    await db.update(groupMembers).set({ userId: newId }).where(eq(groupMembers.userId, oldId));
    await db.update(groupItems).set({ userId: newId }).where(eq(groupItems.userId, oldId));
    await db.update(groupMatches).set({ giverId: newId }).where(eq(groupMatches.giverId, oldId));
    await db.update(groupMatches).set({ receiverId: newId }).where(eq(groupMatches.receiverId, oldId));
    await db.update(groupItemClaims).set({ claimerId: newId }).where(eq(groupItemClaims.claimerId, oldId));
    const [user] = await db.update(users).set({ id: newId }).where(eq(users.id, oldId)).returning();
    return user;
  }

  async createUser(data: { id: string; email?: string | null }): Promise<User> {
    const [user] = await db.insert(users).values({
      id: data.id,
      email: data.email || null,
    }).returning();
    return user;
  }

  async updateUserProfile(userId: string, data: { firstName?: string; lastName?: string; email?: string; phone?: string; birthday?: string; holidaysJson?: string; profileImageUrl?: string }): Promise<User | undefined> {
    const updateData: Record<string, any> = {
      profileCompleted: new Date(),
      updatedAt: new Date(),
    };
    
    if (data.firstName !== undefined && data.firstName !== "") {
      updateData.firstName = data.firstName;
    }
    if (data.lastName !== undefined && data.lastName !== "") {
      updateData.lastName = data.lastName;
    }
    if (data.email !== undefined && data.email !== "") {
      updateData.email = data.email;
    }
    if (data.phone !== undefined && data.phone !== "") {
      updateData.phone = data.phone;
    }
    if (data.birthday !== undefined) {
      updateData.birthday = data.birthday;
    }
    if (data.holidaysJson !== undefined) {
      updateData.holidaysJson = data.holidaysJson;
    }
    if (data.profileImageUrl !== undefined) {
      updateData.profileImageUrl = data.profileImageUrl;
    }

    const [user] = await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async createFriendship(data: InsertFriendship): Promise<Friendship> {
    const [friendship] = await db.insert(friendships).values({
      requesterId: data.requesterId,
      addresseeId: data.addresseeId,
      status: data.status || "pending",
    }).returning();
    return friendship;
  }

  async getFriendship(userId1: string, userId2: string): Promise<Friendship | undefined> {
    const [friendship] = await db.select().from(friendships)
      .where(or(
        and(eq(friendships.requesterId, userId1), eq(friendships.addresseeId, userId2)),
        and(eq(friendships.requesterId, userId2), eq(friendships.addresseeId, userId1))
      ));
    return friendship;
  }

  async updateFriendshipStatus(id: number, status: string): Promise<Friendship | undefined> {
    const [friendship] = await db.update(friendships)
      .set({ status, updatedAt: new Date() })
      .where(eq(friendships.id, id))
      .returning();
    return friendship;
  }

  async deleteFriendship(id: number): Promise<void> {
    await db.delete(friendships).where(eq(friendships.id, id));
  }

  async getPendingFriendRequests(userId: string): Promise<Array<Friendship & { requester: User }>> {
    const results = await db.select({
      id: friendships.id,
      requesterId: friendships.requesterId,
      addresseeId: friendships.addresseeId,
      status: friendships.status,
      createdAt: friendships.createdAt,
      updatedAt: friendships.updatedAt,
      requester: users,
    })
      .from(friendships)
      .innerJoin(users, eq(friendships.requesterId, users.id))
      .where(and(
        eq(friendships.addresseeId, userId),
        eq(friendships.status, "pending")
      ));
    return results;
  }

  async getAcceptedFriends(userId: string): Promise<Array<User & { friendshipId: number }>> {
    const sentRequests = await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      phone: users.phone,
      birthday: users.birthday,
      profileImageUrl: users.profileImageUrl,
      profileCompleted: users.profileCompleted,
      onboardingCompleted: users.onboardingCompleted,
      onboardingCompletedAt: users.onboardingCompletedAt,
      holidaysJson: users.holidaysJson,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      friendshipId: friendships.id,
    })
      .from(friendships)
      .innerJoin(users, eq(friendships.addresseeId, users.id))
      .where(and(
        eq(friendships.requesterId, userId),
        eq(friendships.status, "accepted")
      ));

    const receivedRequests = await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      phone: users.phone,
      birthday: users.birthday,
      profileImageUrl: users.profileImageUrl,
      profileCompleted: users.profileCompleted,
      onboardingCompleted: users.onboardingCompleted,
      onboardingCompletedAt: users.onboardingCompletedAt,
      holidaysJson: users.holidaysJson,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      friendshipId: friendships.id,
    })
      .from(friendships)
      .innerJoin(users, eq(friendships.requesterId, users.id))
      .where(and(
        eq(friendships.addresseeId, userId),
        eq(friendships.status, "accepted")
      ));

    return [...sentRequests, ...receivedRequests];
  }

  async getPeopleByUserId(userId: string): Promise<Person[]> {
    return db.select().from(people).where(eq(people.userId, userId));
  }

  async createPerson(data: Omit<InsertPerson, "id" | "createdAt" | "updatedAt">): Promise<Person> {
    const [person] = await db.insert(people).values(data).returning();
    return person;
  }

  async updateUserOnboarding(userId: string, data: { holidaysJson?: string; onboardingCompleted?: boolean }): Promise<User | undefined> {
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };
    
    if (data.holidaysJson !== undefined) {
      updateData.holidaysJson = data.holidaysJson;
    }
    if (data.onboardingCompleted) {
      updateData.onboardingCompleted = true;
      updateData.onboardingCompletedAt = new Date();
    }

    const [user] = await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async createGiftGroup(data: { name: string; ownerId: string; budget?: string; eventDate?: string; notes?: string }): Promise<GiftGroup> {
    let attempts = 0;
    while (attempts < 5) {
      try {
        const inviteCode = randomBytes(3).toString("hex").toUpperCase().slice(0, 6);
        const [group] = await db.insert(giftGroups).values({
          name: data.name,
          ownerId: data.ownerId,
          budget: data.budget,
          eventDate: data.eventDate,
          notes: data.notes,
          inviteCode,
        }).returning();
        return group;
      } catch (error: any) {
        if (error.code === "23505" && error.constraint?.includes("invite_code")) {
          attempts++;
          continue;
        }
        throw error;
      }
    }
    throw new Error("Failed to generate unique invite code after 5 attempts");
  }

  async getGiftGroupByInviteCode(code: string): Promise<GiftGroup | undefined> {
    const [group] = await db.select().from(giftGroups).where(eq(giftGroups.inviteCode, code));
    return group;
  }

  async getGiftGroupById(id: number): Promise<GiftGroup | undefined> {
    const [group] = await db.select().from(giftGroups).where(eq(giftGroups.id, id));
    return group;
  }

  async getGroupsByUserId(userId: string): Promise<GiftGroup[]> {
    const memberships = await db.select().from(groupMembers).where(eq(groupMembers.userId, userId));
    if (memberships.length === 0) return [];
    const groupIds = memberships.map(m => m.groupId);
    return db.select().from(giftGroups).where(inArray(giftGroups.id, groupIds));
  }

  async addGroupMember(groupId: number, userId: string): Promise<GroupMember> {
    const [member] = await db.insert(groupMembers).values({ groupId, userId }).returning();
    return member;
  }

  async getGroupMembers(groupId: number): Promise<Array<GroupMember & { user: User }>> {
    const results = await db.select({
      id: groupMembers.id,
      groupId: groupMembers.groupId,
      userId: groupMembers.userId,
      joinedAt: groupMembers.joinedAt,
      user: users,
    })
      .from(groupMembers)
      .innerJoin(users, eq(groupMembers.userId, users.id))
      .where(eq(groupMembers.groupId, groupId));
    return results;
  }

  async isGroupMember(groupId: number, userId: string): Promise<boolean> {
    const [member] = await db.select().from(groupMembers)
      .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
    return !!member;
  }

  async createGroupItem(data: { groupId: number; userId: string; name: string; link?: string; category: string; notes?: string; conditionPreference?: string }): Promise<GroupItem> {
    const [item] = await db.insert(groupItems).values(data).returning();
    return item;
  }

  async getGroupItemsByGroupAndUser(groupId: number, userId: string): Promise<GroupItem[]> {
    return db.select().from(groupItems)
      .where(and(eq(groupItems.groupId, groupId), eq(groupItems.userId, userId)));
  }

  async deleteGroupItem(id: number): Promise<void> {
    await db.delete(groupItemClaims).where(eq(groupItemClaims.groupItemId, id));
    await db.delete(groupItems).where(eq(groupItems.id, id));
  }

  async generateMatches(groupId: number, memberIds: string[]): Promise<GroupMatch[]> {
    await db.delete(groupMatches).where(eq(groupMatches.groupId, groupId));

    const shuffled = [...memberIds];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const matches: GroupMatch[] = [];
    for (let i = 0; i < shuffled.length; i++) {
      const giverId = shuffled[i];
      const receiverId = shuffled[(i + 1) % shuffled.length];
      const [match] = await db.insert(groupMatches).values({ groupId, giverId, receiverId }).returning();
      matches.push(match);
    }

    await db.update(giftGroups).set({ matchesGenerated: true }).where(eq(giftGroups.id, groupId));
    return matches;
  }

  async getMatchForGiver(groupId: number, giverId: string): Promise<GroupMatch | undefined> {
    const [match] = await db.select().from(groupMatches)
      .where(and(eq(groupMatches.groupId, groupId), eq(groupMatches.giverId, giverId)));
    return match;
  }

  async claimGroupItem(groupItemId: number, claimerId: string): Promise<GroupItemClaim> {
    const [claim] = await db.insert(groupItemClaims).values({ groupItemId, claimerId }).returning();
    return claim;
  }

  async getClaimsByGroupId(groupId: number): Promise<GroupItemClaim[]> {
    const items = await db.select().from(groupItems).where(eq(groupItems.groupId, groupId));
    if (items.length === 0) return [];
    const itemIds = items.map(i => i.id);
    return db.select().from(groupItemClaims).where(inArray(groupItemClaims.groupItemId, itemIds));
  }
}

export const storage = new DatabaseStorage();
