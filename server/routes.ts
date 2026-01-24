import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";
import { insertItemSchema, insertPurchaseSchema, updateItemSchema, type Category, type SustainabilityInsight, type ConditionPreference } from "@shared/schema";
import OpenAI from "openai";

const objectStorageService = new ObjectStorageService();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function getRuleBasedInsight(category: Category, conditionPreference: ConditionPreference | null): SustainabilityInsight {
  if (category === "experience") {
    return {
      impactLevel: "low",
      explanation: "Experiences typically have a lower environmental impact than physical products as they don't require manufacturing, shipping, or packaging.",
    };
  }
  if (conditionPreference === "prefer_secondhand" || conditionPreference === "must_be_secondhand") {
    return {
      impactLevel: "low",
      explanation: "Second-hand items extend product lifecycles and reduce demand for new manufacturing, significantly lowering environmental impact.",
    };
  }
  return {
    impactLevel: "medium",
    explanation: "Physical products have varying environmental impacts depending on materials, manufacturing processes, and shipping distances.",
  };
}

async function generateAIInsight(item: {
  name: string;
  category: string;
  conditionPreference?: string | null;
}): Promise<SustainabilityInsight> {
  try {
    const conditionText = item.conditionPreference === "must_be_secondhand" || item.conditionPreference === "prefer_secondhand" 
      ? "Open to second-hand" 
      : "New";
    
    const prompt = `You are a sustainability expert. Analyze the environmental impact of this wishlist item and provide helpful, non-judgmental insights.

Item: ${item.name}
Category: ${item.category}
Condition: ${conditionText}

Provide a JSON response with:
1. "impactLevel": "low", "medium", or "high"
2. "explanation": A brief, informational explanation (2-3 sentences max) about the sustainability considerations
3. "alternatives": An array of 1-2 more sustainable alternatives if applicable (empty array if none)

Be informational and helpful, not judgmental. Focus on empowering the user with knowledge.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from AI");

    const parsed = JSON.parse(content);
    return {
      impactLevel: parsed.impactLevel || "medium",
      explanation: parsed.explanation || "Unable to generate sustainability insights.",
      alternatives: parsed.alternatives || [],
      cachedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("AI insight generation failed:", error);
    return getRuleBasedInsight(item.category as Category, item.conditionPreference as ConditionPreference | null);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);
  registerObjectStorageRoutes(app);

  app.get("/api/wishlists", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const wishlists = await storage.getWishlistsByUserId(userId);
      res.json(wishlists);
    } catch (error) {
      console.error("Error fetching wishlists:", error);
      res.status(500).json({ message: "Failed to fetch wishlists" });
    }
  });

  app.post("/api/wishlists", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { title, type } = req.body;
      
      const wishlist = await storage.createWishlist({
        userId,
        title: title || "My Wishlist",
        type: type || "general",
      });
      
      res.status(201).json(wishlist);
    } catch (error) {
      console.error("Error creating wishlist:", error);
      res.status(500).json({ message: "Failed to create wishlist" });
    }
  });

  app.get("/api/wishlists/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const wishlistId = parseInt(req.params.id);
      
      const wishlist = await storage.getWishlistById(wishlistId);
      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }
      
      if (wishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to access this wishlist" });
      }

      const wishlistItems = await storage.getItemsByWishlistId(wishlist.id);
      const itemIds = wishlistItems.map(item => item.id);
      const purchasesList = await storage.getPurchasesByItemIds(itemIds);
      const purchasedItemIds = purchasesList.map(p => p.itemId);

      res.json({
        ...wishlist,
        items: wishlistItems,
        purchasedItemIds,
      });
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.patch("/api/wishlists/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const wishlistId = parseInt(req.params.id);
      
      const wishlist = await storage.getWishlistById(wishlistId);
      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }
      
      if (wishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this wishlist" });
      }

      const { title, type } = req.body;
      const updated = await storage.updateWishlist(wishlistId, { title, type });
      res.json(updated);
    } catch (error) {
      console.error("Error updating wishlist:", error);
      res.status(500).json({ message: "Failed to update wishlist" });
    }
  });

  app.delete("/api/wishlists/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const wishlistId = parseInt(req.params.id);
      
      const wishlist = await storage.getWishlistById(wishlistId);
      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }
      
      if (wishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this wishlist" });
      }

      await storage.deleteWishlist(wishlistId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting wishlist:", error);
      res.status(500).json({ message: "Failed to delete wishlist" });
    }
  });

  app.post("/api/wishlists/:wishlistId/items", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const wishlistId = parseInt(req.params.wishlistId);
      
      const wishlist = await storage.getWishlistById(wishlistId);
      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }
      
      if (wishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to add items to this wishlist" });
      }

      const validatedData = insertItemSchema.parse({
        ...req.body,
        wishlistId: wishlist.id,
      });

      const item = await storage.createItem(validatedData);

      generateAIInsight({
        name: item.name,
        category: item.category,
        conditionPreference: item.conditionPreference,
      }).then(insight => {
        storage.updateItemSustainabilityInsight(item.id, insight);
      }).catch(console.error);

      res.status(201).json(item);
    } catch (error: any) {
      console.error("Error creating item:", error);
      if (error.name === "ZodError") {
        res.status(400).json({ message: "Invalid item data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create item" });
      }
    }
  });

  app.patch("/api/items/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.id);
      
      const existingItem = await storage.getItemById(itemId);
      if (!existingItem) {
        return res.status(404).json({ message: "Item not found" });
      }

      const wishlist = await storage.getWishlistById(existingItem.wishlistId);
      if (!wishlist || wishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this item" });
      }

      const validatedData = updateItemSchema.parse(req.body);
      const item = await storage.updateItem(itemId, validatedData);

      if (item) {
        generateAIInsight({
          name: item.name,
          category: item.category,
          conditionPreference: item.conditionPreference,
        }).then(insight => {
          storage.updateItemSustainabilityInsight(item.id, insight);
        }).catch(console.error);
      }

      res.json(item);
    } catch (error) {
      console.error("Error updating item:", error);
      res.status(500).json({ message: "Failed to update item" });
    }
  });

  app.delete("/api/items/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const itemId = parseInt(req.params.id);
      
      const existingItem = await storage.getItemById(itemId);
      if (!existingItem) {
        return res.status(404).json({ message: "Item not found" });
      }

      const wishlist = await storage.getWishlistById(existingItem.wishlistId);
      if (!wishlist || wishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this item" });
      }

      await storage.deleteItem(itemId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting item:", error);
      res.status(500).json({ message: "Failed to delete item" });
    }
  });

  app.post("/api/items/copy-bulk", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { itemIds, targetWishlistId } = req.body;
      
      if (!Array.isArray(itemIds) || itemIds.length === 0) {
        return res.status(400).json({ message: "No items to copy" });
      }

      const targetWishlist = await storage.getWishlistById(targetWishlistId);
      if (!targetWishlist || targetWishlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to copy to this wishlist" });
      }

      const copiedItems = [];
      for (const itemId of itemIds) {
        const existingItem = await storage.getItemById(itemId);
        if (!existingItem) continue;

        const sourceWishlist = await storage.getWishlistById(existingItem.wishlistId);
        if (!sourceWishlist || sourceWishlist.userId !== userId) continue;

        const newItem = await storage.createItem({
          wishlistId: targetWishlistId,
          name: existingItem.name,
          category: existingItem.category as Category,
          conditionPreference: existingItem.conditionPreference as ConditionPreference | null,
          notes: existingItem.notes,
          link: existingItem.link,
        });

        if (existingItem.sustainabilityInsight) {
          await storage.updateItemSustainabilityInsight(newItem.id, existingItem.sustainabilityInsight as SustainabilityInsight);
        }

        copiedItems.push(newItem);
      }

      res.status(201).json({ copied: copiedItems.length, items: copiedItems });
    } catch (error) {
      console.error("Error copying items:", error);
      res.status(500).json({ message: "Failed to copy items" });
    }
  });

  app.get("/api/shared/:token", async (req: Request, res: Response) => {
    try {
      const { token } = req.params;
      const wishlist = await storage.getWishlistByShareToken(token);
      
      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }

      const owner = await storage.getUserById(wishlist.userId);
      const wishlistItems = await storage.getItemsByWishlistId(wishlist.id);
      const itemIds = wishlistItems.map(item => item.id);
      const purchasesList = await storage.getPurchasesByItemIds(itemIds);
      const purchasedItemIds = purchasesList.map(p => p.itemId);

      res.json({
        id: wishlist.id,
        title: wishlist.title,
        items: wishlistItems,
        purchasedItemIds,
        owner: owner ? {
          firstName: owner.firstName,
          lastName: owner.lastName,
          profileImageUrl: owner.profileImageUrl,
        } : null,
      });
    } catch (error) {
      console.error("Error fetching shared wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/shared/:token/purchase", async (req: Request, res: Response) => {
    try {
      const { token } = req.params;
      const wishlist = await storage.getWishlistByShareToken(token);
      
      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }

      const { itemId, giftingMethod } = req.body;
      
      const item = await storage.getItemById(itemId);
      if (!item || item.wishlistId !== wishlist.id) {
        return res.status(404).json({ message: "Item not found" });
      }

      const existingPurchase = await storage.getPurchaseByItemId(itemId);
      if (existingPurchase) {
        return res.status(400).json({ message: "Item already purchased" });
      }

      const validatedData = insertPurchaseSchema.parse({
        itemId,
        giftingMethod,
      });

      const purchase = await storage.createPurchase(validatedData);
      res.status(201).json(purchase);
    } catch (error: any) {
      console.error("Error creating purchase:", error);
      if (error.name === "ZodError") {
        res.status(400).json({ message: "Invalid purchase data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to record purchase" });
      }
    }
  });

  app.patch("/api/users/profile", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, email, phone, birthday, holidaysJson, profileImageUrl } = req.body;

      if (!firstName && !lastName && !email && !phone && birthday === undefined && holidaysJson === undefined && profileImageUrl === undefined) {
        return res.status(400).json({ message: "At least one field must be provided" });
      }

      let normalizedImageUrl = profileImageUrl;
      if (profileImageUrl) {
        normalizedImageUrl = await objectStorageService.trySetObjectEntityAclPolicy(
          profileImageUrl,
          { owner: userId, visibility: "public" }
        );
      }

      const user = await storage.updateUserProfile(userId, {
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        email: email || undefined,
        phone: phone || undefined,
        birthday: birthday,
        holidaysJson: holidaysJson,
        profileImageUrl: normalizedImageUrl,
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/users/search", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const query = req.query.q as string;
      
      if (!query || query.length < 2) {
        return res.json([]);
      }

      const users = await storage.searchUsers(query, userId);
      res.json(users);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  app.get("/api/friends", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const friends = await storage.getAcceptedFriends(userId);
      res.json(friends);
    } catch (error) {
      console.error("Error fetching friends:", error);
      res.status(500).json({ message: "Failed to fetch friends" });
    }
  });

  app.get("/api/friends/requests", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const requests = await storage.getPendingFriendRequests(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching friend requests:", error);
      res.status(500).json({ message: "Failed to fetch friend requests" });
    }
  });

  app.post("/api/friends/request", isAuthenticated, async (req: any, res: Response) => {
    try {
      const requesterId = req.user.claims.sub;
      const { addresseeId } = req.body;

      if (!addresseeId) {
        return res.status(400).json({ message: "Addressee ID is required" });
      }

      if (requesterId === addresseeId) {
        return res.status(400).json({ message: "Cannot send friend request to yourself" });
      }

      const existingFriendship = await storage.getFriendship(requesterId, addresseeId);
      if (existingFriendship) {
        if (existingFriendship.status === "accepted") {
          return res.status(400).json({ message: "Already friends" });
        }
        if (existingFriendship.status === "pending") {
          return res.status(400).json({ message: "Friend request already pending" });
        }
      }

      const friendship = await storage.createFriendship({
        requesterId,
        addresseeId,
      });
      res.status(201).json(friendship);
    } catch (error) {
      console.error("Error creating friend request:", error);
      res.status(500).json({ message: "Failed to send friend request" });
    }
  });

  app.patch("/api/friends/:id/accept", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const friendshipId = parseInt(req.params.id);

      const friendship = await storage.updateFriendshipStatus(friendshipId, "accepted");
      if (!friendship) {
        return res.status(404).json({ message: "Friend request not found" });
      }

      if (friendship.addresseeId !== userId) {
        return res.status(403).json({ message: "Not authorized to accept this request" });
      }

      res.json(friendship);
    } catch (error) {
      console.error("Error accepting friend request:", error);
      res.status(500).json({ message: "Failed to accept friend request" });
    }
  });

  app.patch("/api/friends/:id/reject", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const friendshipId = parseInt(req.params.id);

      const friendship = await storage.updateFriendshipStatus(friendshipId, "rejected");
      if (!friendship) {
        return res.status(404).json({ message: "Friend request not found" });
      }

      if (friendship.addresseeId !== userId) {
        return res.status(403).json({ message: "Not authorized to reject this request" });
      }

      res.json(friendship);
    } catch (error) {
      console.error("Error rejecting friend request:", error);
      res.status(500).json({ message: "Failed to reject friend request" });
    }
  });

  app.delete("/api/friends/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const friendshipId = parseInt(req.params.id);

      const friendship = await storage.getFriendship(userId, userId);
      
      await storage.deleteFriendship(friendshipId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing friend:", error);
      res.status(500).json({ message: "Failed to remove friend" });
    }
  });

  app.get("/api/friends/:userId/wishlists", isAuthenticated, async (req: any, res: Response) => {
    try {
      const currentUserId = req.user.claims.sub;
      const friendUserId = req.params.userId;

      const friendship = await storage.getFriendship(currentUserId, friendUserId);
      if (!friendship || friendship.status !== "accepted") {
        return res.status(403).json({ message: "You are not friends with this user" });
      }

      const wishlists = await storage.getWishlistsByUserId(friendUserId);
      const friendUser = await storage.getUserById(friendUserId);

      const wishlistsWithItems = await Promise.all(
        wishlists.map(async (wishlist) => {
          const wishlistItems = await storage.getItemsByWishlistId(wishlist.id);
          const itemIds = wishlistItems.map(item => item.id);
          const purchasesList = await storage.getPurchasesByItemIds(itemIds);
          const purchasedItemIds = purchasesList.map(p => p.itemId);
          return {
            ...wishlist,
            items: wishlistItems,
            purchasedItemIds,
          };
        })
      );

      res.json({
        owner: friendUser,
        wishlists: wishlistsWithItems,
      });
    } catch (error) {
      console.error("Error fetching friend's wishlists:", error);
      res.status(500).json({ message: "Failed to fetch wishlists" });
    }
  });

  app.post("/api/friends/:userId/items/:itemId/purchase", isAuthenticated, async (req: any, res: Response) => {
    try {
      const currentUserId = req.user.claims.sub;
      const friendUserId = req.params.userId;
      const itemId = parseInt(req.params.itemId);

      const friendship = await storage.getFriendship(currentUserId, friendUserId);
      if (!friendship || friendship.status !== "accepted") {
        return res.status(403).json({ message: "You are not friends with this user" });
      }
      
      const item = await storage.getItemById(itemId);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }

      const wishlist = await storage.getWishlistById(item.wishlistId);
      if (!wishlist || wishlist.userId !== friendUserId) {
        return res.status(404).json({ message: "Item not found in friend's wishlist" });
      }

      const existingPurchase = await storage.getPurchaseByItemId(itemId);
      if (existingPurchase) {
        return res.status(400).json({ message: "Item already purchased" });
      }

      const { giftingMethod } = req.body;
      const validatedData = insertPurchaseSchema.parse({
        itemId,
        giftingMethod,
      });

      const purchase = await storage.createPurchase(validatedData);
      res.status(201).json(purchase);
    } catch (error: any) {
      console.error("Error creating purchase:", error);
      if (error.name === "ZodError") {
        res.status(400).json({ message: "Invalid purchase data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to record purchase" });
      }
    }
  });

  // People management routes (gift recipients)
  app.get("/api/people", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const peopleList = await storage.getPeopleByUserId(userId);
      res.json(peopleList);
    } catch (error) {
      console.error("Error fetching people:", error);
      res.status(500).json({ message: "Failed to fetch people" });
    }
  });

  app.post("/api/people", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { name, birthday, relationship, notes } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Name is required" });
      }

      const person = await storage.createPerson({
        userId,
        name: name.trim(),
        birthday: birthday || null,
        relationship: relationship || null,
        notes: notes || null,
      });
      
      res.status(201).json(person);
    } catch (error) {
      console.error("Error creating person:", error);
      res.status(500).json({ message: "Failed to add person" });
    }
  });

  // Onboarding completion route
  app.post("/api/users/onboarding/complete", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { holidays } = req.body;
      
      const holidaysJson = holidays ? JSON.stringify(holidays) : null;
      
      const user = await storage.updateUserOnboarding(userId, {
        holidaysJson: holidaysJson || undefined,
        onboardingCompleted: true,
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(user);
    } catch (error) {
      console.error("Error completing onboarding:", error);
      res.status(500).json({ message: "Failed to complete onboarding" });
    }
  });

  return httpServer;
}
