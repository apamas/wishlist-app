import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const wishlistTypeEnum = z.enum([
  "general",
  "baby_registry",
  "wedding",
  "housewarming",
  "birthday"
]);
export type WishlistType = z.infer<typeof wishlistTypeEnum>;

export const wishlistTypeLabels: Record<WishlistType, string> = {
  general: "General Wishlist",
  baby_registry: "Baby Registry",
  wedding: "Wedding Registry",
  housewarming: "Housewarming",
  birthday: "Birthday Wishlist",
};

export const wishlists = pgTable("wishlists", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull().default("My Wishlist"),
  type: text("type").notNull().default("general"),
  shareToken: varchar("share_token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const categoryEnum = z.enum(["product", "experience"]);
export type Category = z.infer<typeof categoryEnum>;

export const conditionPreferenceEnum = z.enum([
  "must_be_new",
  "prefer_new",
  "prefer_secondhand",
  "must_be_secondhand"
]);
export type ConditionPreference = z.infer<typeof conditionPreferenceEnum>;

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
  conditionPreference: text("condition_preference"),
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
}).extend({
  type: wishlistTypeEnum.optional(),
});

export const updateItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
  wishlistId: true,
}).extend({
  category: categoryEnum.optional(),
  conditionPreference: conditionPreferenceEnum.nullable().optional(),
}).partial();

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
}).extend({
  category: categoryEnum,
  conditionPreference: conditionPreferenceEnum.nullable().optional(),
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
