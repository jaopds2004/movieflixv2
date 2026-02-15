import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Content routes
  content: router({
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getContentById(input.id);
      }),

    getByType: publicProcedure
      .input(z.object({ 
        type: z.enum(["movie", "series", "anime"]),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return db.getContentsByType(input.type, input.limit, input.offset);
      }),

    search: publicProcedure
      .input(z.object({ 
        query: z.string(),
        type: z.enum(["movie", "series", "anime"]).optional(),
      }))
      .query(async ({ input }) => {
        return db.searchContents(input.query, input.type);
      }),

  }),

  // Admin routes for content management
  admin: router({
    // List all content with pagination
    listContent: publicProcedure
      .input(z.object({
        type: z.enum(["movie", "series", "anime"]).optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }))
      .query(async ({ input, ctx }) => {
        if (input.type) {
          return db.getContentsByType(input.type, input.limit, input.offset);
        }
        return db.getAllContents(input.limit, input.offset);
      }),

    // Create new content
    createContent: publicProcedure
      .input(z.object({
        title: z.string(),
        type: z.enum(["movie", "series", "anime"]),
        imdbId: z.string().optional(),
        tmdbId: z.string().optional(),
        description: z.string().optional(),
        posterUrl: z.string().optional(),
        backdropUrl: z.string().optional(),
        releaseYear: z.number().optional(),
        totalSeasons: z.number().optional(),
        genres: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createContent(input);
      }),

    // Update existing content
    updateContent: publicProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        type: z.enum(["movie", "series", "anime"]).optional(),
        imdbId: z.string().optional(),
        tmdbId: z.string().optional(),
        description: z.string().optional(),
        posterUrl: z.string().optional(),
        backdropUrl: z.string().optional(),
        releaseYear: z.number().optional(),
        totalSeasons: z.number().optional(),
        genres: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.updateContent(input);
      }),

    // Delete content
    deleteContent: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return db.deleteContent(input.id);
      }),

    // Create episode
    createEpisode: publicProcedure
      .input(z.object({
        contentId: z.number(),
        season: z.number(),
        episode: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createEpisode(input);
      }),

    // Update episode
    updateEpisode: publicProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.updateEpisode(input);
      }),

    // Delete episode
    deleteEpisode: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return db.deleteEpisode(input.id);
      }),

    // Get all episodes for a content
    listEpisodes: publicProcedure
      .input(z.object({ contentId: z.number() }))
      .query(async ({ input, ctx }) => {
        return db.getEpisodesByContent(input.contentId);
      }),

    // Banner management
    listBanners: publicProcedure
      .input(z.object({ includeInactive: z.boolean().optional() }))
      .query(async ({ input, ctx }) => {
        return db.getAllBanners(input.includeInactive || false);
      }),

    createBanner: publicProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        youtubeTrailerUrl: z.string(),
        backdropUrl: z.string().optional(),
        isActive: z.number().optional(),
        displayOrder: z.number().optional(),
        contentId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createBanner(input);
      }),

    updateBanner: publicProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        youtubeTrailerUrl: z.string().optional(),
        backdropUrl: z.string().optional(),
        isActive: z.number().optional(),
        displayOrder: z.number().optional(),
        contentId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.updateBanner(input);
      }),

    deleteBanner: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return db.deleteBanner(input.id);
      }),

    toggleBannerStatus: publicProcedure
      .input(z.object({ id: z.number(), isActive: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return db.toggleBannerStatus(input.id, input.isActive);
      }),
  }),

  // Episodes routes
  episodes: router({
    getByContent: publicProcedure
      .input(z.object({ 
        contentId: z.number(),
        season: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return db.getEpisodesByContent(input.contentId, input.season);
      }),

    create: publicProcedure
      .input(z.object({
        contentId: z.number(),
        season: z.number(),
        episode: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createEpisode(input);
      }),
  }),

  // Favorites routes
  favorites: router({
    list: publicProcedure
      .query(async ({ ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.getUserFavorites(userId);
      }),

    add: publicProcedure
      .input(z.object({ contentId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.addFavorite(userId, input.contentId);
      }),

    remove: publicProcedure
      .input(z.object({ contentId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.removeFavorite(userId, input.contentId);
      }),

    check: publicProcedure
      .input(z.object({ contentId: z.number() }))
      .query(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.isFavorite(userId, input.contentId);
      }),
  }),

  // Watch history routes
  watchHistory: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.getUserWatchHistory(userId, input.limit);
      }),

    update: publicProcedure
      .input(z.object({
        contentId: z.number(),
        season: z.number().optional(),
        episode: z.number().optional(),
        progress: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.updateWatchHistory({
          userId: userId,
          contentId: input.contentId,
          season: input.season,
          episode: input.episode,
          progress: input.progress,
        });
      }),
  }),

  // Ratings routes
  ratings: router({
    getByContent: publicProcedure
      .input(z.object({ contentId: z.number() }))
      .query(async ({ input }) => {
        return db.getContentRatings(input.contentId);
      }),

    getUserRating: publicProcedure
      .input(z.object({ contentId: z.number() }))
      .query(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.getUserRating(userId, input.contentId);
      }),

    createOrUpdate: publicProcedure
      .input(z.object({
        contentId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.createOrUpdateRating({
          userId: userId,
          contentId: input.contentId,
          rating: input.rating,
          comment: input.comment,
        });
      }),
  }),

  // Notifications routes
  notifications: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input, ctx }) => {
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        return db.getUserNotifications(userId, input.limit);
      }),

    markAsRead: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.markNotificationAsRead(input.id);
      }),
  }),

  // Public banners route
  banners: router({
    getActive: publicProcedure
      .query(async () => {
        return db.getAllBanners(false); // Only active banners
      }),
  }),

  // Recommendations using LLM
  recommendations: router({
    getPersonalized: publicProcedure
      .query(async ({ ctx }) => {
        // Get user's watch history, favorites, and ratings
        const userId = ctx.user?.id || 1; // Default user ID when no auth
        const [watchHistory, favorites, allContents] = await Promise.all([
          db.getUserWatchHistory(userId, 10),
          db.getUserFavorites(userId),
          db.getContentsByType("movie", 100, 0),
        ]);

        // Prepare data for LLM
        const watchedTitles = watchHistory.map(w => w.content?.title).filter(Boolean);
        const favoriteTitles = favorites.map(f => f.content?.title).filter(Boolean);
        
        const prompt = `Você é um assistente de recomendação de filmes, séries e animes. 
        
Baseado no histórico do usuário:
- Assistiu recentemente: ${watchedTitles.join(", ")}
- Favoritos: ${favoriteTitles.join(", ")}

Analise os padrões de preferência e recomende 5 conteúdos similares da lista abaixo que o usuário provavelmente vai gostar.

Conteúdos disponíveis: ${allContents.map(c => `${c.title} (${c.type})`).join(", ")}

Responda APENAS com um JSON array de títulos recomendados, exemplo: ["Título 1", "Título 2", "Título 3"]`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "Você é um especialista em recomendação de entretenimento." },
              { role: "user", content: prompt },
            ],
          });

          const messageContent = response.choices[0]?.message?.content;
          const content = typeof messageContent === 'string' ? messageContent : "[]";
          let recommendedTitles: string[] = [];
          try {
            recommendedTitles = JSON.parse(content);
          } catch {
            recommendedTitles = [];
          }
          
          // Find matching contents
          const recommendations = allContents.filter(c => 
            recommendedTitles.some((title: string) => 
              c.title.toLowerCase().includes(title.toLowerCase()) || 
              title.toLowerCase().includes(c.title.toLowerCase())
            )
          ).slice(0, 5);

          return recommendations;
        } catch (error) {
          console.error("LLM recommendation error:", error);
          // Fallback: return random popular content
          return allContents.slice(0, 5);
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
