import { 
  wishlists, items, purchases,
  type Wishlist, type InsertWishlist,
  type Item, type InsertItem,
  type Purchase, type InsertPurchase,
  type SustainabilityInsight
} from "@shared/schema";
import { db } from "./db";
import { eq, and, inArray } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  getWishlistByUserId(userId: string): Promise<Wishlist | undefined>;
  getWishlistByShareToken(shareToken: string): Promise<Wishlist | undefined>;
  createWishlist(data: InsertWishlist): Promise<Wishlist>;
  
  getItemsByWishlistId(wishlistId: number): Promise<Item[]>;
  getItemById(id: number): Promise<Item | undefined>;
  createItem(data: InsertItem): Promise<Item>;
  updateItem(id: number, data: Partial<InsertItem>): Promise<Item | undefined>;
  deleteItem(id: number): Promise<void>;
  updateItemSustainabilityInsight(id: number, insight: SustainabilityInsight): Promise<Item | undefined>;
  
  getPurchasesByItemIds(itemIds: number[]): Promise<Purchase[]>;
  getPurchaseByItemId(itemId: number): Promise<Purchase | undefined>;
  createPurchase(data: InsertPurchase): Promise<Purchase>;
}

function generateShareToken(): string {
  return randomBytes(16).toString("hex");
}

class DatabaseStorage implements IStorage {
  async getWishlistByUserId(userId: string): Promise<Wishlist | undefined> {
    const [wishlist] = await db.select().from(wishlists).where(eq(wishlists.userId, userId));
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
}

export const storage = new DatabaseStorage();
