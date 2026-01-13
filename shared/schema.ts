import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const wishlists = pgTable("wishlists", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull().default("My Wishlist"),
  shareToken: varchar("share_token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const categoryEnum = z.enum(["product", "experience", "secondhand"]);
export type Category = z.infer<typeof categoryEnum>;

export const materialEnum = z.enum([
  "plastic",
  "metal",
  "wood",
  "fabric",
  "leather",
  "glass",
  "paper",
  "mixed",
  "other",
  "unknown"
]);
export type Material = z.infer<typeof materialEnum>;

export const sustainabilityInsightSchema = z.object({
  impactLevel: z.enum(["low", "medium", "high"]),
  explanation: z.string().optional(),
  alternatives: z.array(z.string()).optional(),
  cachedAt: z.string().optional(),
});
export type SustainabilityInsight = z.infer<typeof sustainabilityInsightSchema>;

export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  wishlistId: serial("wishlist_id").notNull(),
  name: text("name").notNull(),
  link: text("link"),
  category: text("category").notNull().default("product"),
  notes: text("notes"),
  material: text("material").default("unknown"),
  brand: text("brand"),
  isNew: boolean("is_new").default(true),
  mustBeNew: boolean("must_be_new").default(false),
  sustainabilityInsight: jsonb("sustainability_insight").$type<SustainabilityInsight>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const giftingMethodEnum = z.enum(["in_person", "delivery_self"]);
export type GiftingMethod = z.infer<typeof giftingMethodEnum>;

export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  itemId: serial("item_id").notNull(),
  giftingMethod: text("gifting_method").notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
});

export const friendshipStatusEnum = z.enum(["pending", "accepted", "rejected"]);
export type FriendshipStatus = z.infer<typeof friendshipStatusEnum>;

export const friendships = pgTable("friendships", {
  id: serial("id").primaryKey(),
  requesterId: varchar("requester_id").notNull(),
  addresseeId: varchar("addressee_id").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertWishlistSchema = createInsertSchema(wishlists).omit({
  id: true,
  createdAt: true,
  shareToken: true,
});

export const updateItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
  wishlistId: true,
  sustainabilityInsight: true,
}).partial();

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
}).extend({
  category: categoryEnum,
  material: materialEnum.optional(),
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  purchasedAt: true,
}).extend({
  giftingMethod: giftingMethodEnum,
});

export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = z.infer<typeof insertWishlistSchema>;

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type UpdateItem = z.infer<typeof updateItemSchema>;

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;

export const insertFriendshipSchema = createInsertSchema(friendships).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  status: friendshipStatusEnum.optional(),
});

export type Friendship = typeof friendships.$inferSelect;
export type InsertFriendship = z.infer<typeof insertFriendshipSchema>;
