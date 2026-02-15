import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  contents, InsertContent,
  episodes, InsertEpisode,
  favorites, InsertFavorite,
  watchHistory, InsertWatchHistory,
  ratings, InsertRating,
  notifications, InsertNotification,
  banners, InsertBanner
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return null;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : null;
}

// Content queries
export async function getContentById(contentId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(contents).where(eq(contents.id, contentId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getContentsByType(type: "movie" | "series" | "anime", limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contents).where(eq(contents.type, type)).limit(limit).offset(offset);
}

export async function searchContents(query: string, type?: "movie" | "series" | "anime") {
  const db = await getDb();
  if (!db) return [];
  
  const { sql, like } = await import("drizzle-orm");
  let baseQuery = db.select().from(contents);
  
  if (type) {
    baseQuery = baseQuery.where(eq(contents.type, type)) as any;
  }
  
  return baseQuery.where(
    sql`${contents.title} LIKE ${`%${query}%`} OR ${contents.imdbId} = ${query} OR ${contents.tmdbId} = ${query}`
  ).limit(20);
}

export async function createContent(content: InsertContent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contents).values(content);
  return result;
}

// Episodes queries
export async function getEpisodesByContent(contentId: number, season?: number) {
  const db = await getDb();
  if (!db) return [];
  const { and } = await import("drizzle-orm");
  
  if (season !== undefined) {
    return db.select().from(episodes).where(
      and(
        eq(episodes.contentId, contentId),
        eq(episodes.season, season)
      )
    );
  }
  
  return db.select().from(episodes).where(eq(episodes.contentId, contentId));
}

export async function createEpisode(episode: InsertEpisode) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(episodes).values(episode);
}

// Favorites queries
export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select({
      id: favorites.id,
      contentId: favorites.contentId,
      createdAt: favorites.createdAt,
      content: contents,
    })
    .from(favorites)
    .leftJoin(contents, eq(favorites.contentId, contents.id))
    .where(eq(favorites.userId, userId));
}

export async function addFavorite(userId: number, contentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(favorites).values({ userId, contentId });
}

export async function removeFavorite(userId: number, contentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { and } = await import("drizzle-orm");
  return db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.contentId, contentId)));
}

export async function isFavorite(userId: number, contentId: number) {
  const db = await getDb();
  if (!db) return false;
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.contentId, contentId)))
    .limit(1);
  return result.length > 0;
}

// Watch history queries
export async function getUserWatchHistory(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  const { desc } = await import("drizzle-orm");
  
  return db
    .select({
      id: watchHistory.id,
      contentId: watchHistory.contentId,
      season: watchHistory.season,
      episode: watchHistory.episode,
      progress: watchHistory.progress,
      lastWatchedAt: watchHistory.lastWatchedAt,
      content: contents,
    })
    .from(watchHistory)
    .leftJoin(contents, eq(watchHistory.contentId, contents.id))
    .where(eq(watchHistory.userId, userId))
    .orderBy(desc(watchHistory.lastWatchedAt))
    .limit(limit);
}

export async function updateWatchHistory(data: InsertWatchHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { and, isNull } = await import("drizzle-orm");
  
  // Check if exists
  const conditions = [
    eq(watchHistory.userId, data.userId),
    eq(watchHistory.contentId, data.contentId),
  ];
  
  if (data.season !== undefined && data.season !== null) {
    conditions.push(eq(watchHistory.season, data.season));
  }
  
  if (data.episode !== undefined && data.episode !== null) {
    conditions.push(eq(watchHistory.episode, data.episode));
  }
  
  const existing = await db.select().from(watchHistory)
    .where(and(...conditions))
    .limit(1);
  
  if (existing.length > 0) {
    return db.update(watchHistory)
      .set({ progress: data.progress, lastWatchedAt: new Date() })
      .where(eq(watchHistory.id, existing[0].id));
  }
  
  return db.insert(watchHistory).values(data);
}

// Ratings queries
export async function getContentRatings(contentId: number) {
  const db = await getDb();
  if (!db) return [];
  const { desc } = await import("drizzle-orm");
  
  return db
    .select({
      id: ratings.id,
      userId: ratings.userId,
      rating: ratings.rating,
      comment: ratings.comment,
      createdAt: ratings.createdAt,
      user: users,
    })
    .from(ratings)
    .leftJoin(users, eq(ratings.userId, users.id))
    .where(eq(ratings.contentId, contentId))
    .orderBy(desc(ratings.createdAt));
}

export async function getUserRating(userId: number, contentId: number) {
  const db = await getDb();
  if (!db) return null;
  const { and } = await import("drizzle-orm");
  
  const result = await db.select().from(ratings)
    .where(and(eq(ratings.userId, userId), eq(ratings.contentId, contentId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function createOrUpdateRating(data: InsertRating) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { and } = await import("drizzle-orm");
  
  const existing = await db.select().from(ratings)
    .where(and(eq(ratings.userId, data.userId), eq(ratings.contentId, data.contentId)))
    .limit(1);
  
  if (existing.length > 0) {
    return db.update(ratings)
      .set({ rating: data.rating, comment: data.comment, updatedAt: new Date() })
      .where(eq(ratings.id, existing[0].id));
  }
  
  return db.insert(ratings).values(data);
}

// Notifications queries
export async function getUserNotifications(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  const { desc } = await import("drizzle-orm");
  
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values(data);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(notifications)
    .set({ isRead: 1 })
    .where(eq(notifications.id, notificationId));
}

// Admin functions for content management
export async function getAllContents(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select()
    .from(contents)
    .orderBy(desc(contents.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateContent(data: { id: number; [key: string]: any }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { id, ...updates } = data;
  return db.update(contents)
    .set(updates)
    .where(eq(contents.id, id));
}

export async function deleteContent(contentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete related data first
  await db.delete(episodes).where(eq(episodes.contentId, contentId));
  await db.delete(favorites).where(eq(favorites.contentId, contentId));
  await db.delete(watchHistory).where(eq(watchHistory.contentId, contentId));
  await db.delete(ratings).where(eq(ratings.contentId, contentId));
  await db.delete(notifications).where(eq(notifications.contentId, contentId));
  
  // Delete the content
  return db.delete(contents).where(eq(contents.id, contentId));
}

export async function updateEpisode(data: { id: number; [key: string]: any }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { id, ...updates } = data;
  return db.update(episodes)
    .set(updates)
    .where(eq(episodes.id, id));
}

export async function deleteEpisode(episodeId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(episodes).where(eq(episodes.id, episodeId));
}

// Banner functions
export async function getAllBanners(includeInactive = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  if (includeInactive) {
    return db.select().from(banners).orderBy(desc(banners.displayOrder), desc(banners.createdAt));
  }
  
  return db.select()
    .from(banners)
    .where(eq(banners.isActive, 1))
    .orderBy(desc(banners.displayOrder), desc(banners.createdAt));
}

export async function getBannerById(bannerId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(banners).where(eq(banners.id, bannerId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createBanner(data: InsertBanner) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(banners).values(data);
}

export async function updateBanner(data: { id: number; [key: string]: any }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { id, ...updates } = data;
  return db.update(banners)
    .set(updates)
    .where(eq(banners.id, id));
}

export async function deleteBanner(bannerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(banners).where(eq(banners.id, bannerId));
}

export async function toggleBannerStatus(bannerId: number, isActive: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(banners)
    .set({ isActive })
    .where(eq(banners.id, bannerId));
}
