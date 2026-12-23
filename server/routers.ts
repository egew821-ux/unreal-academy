import { COOKIE_NAME } from "@shared/const";
import { getAdminContent, getLearnerStateForUser, getLessonProgressForUser, getPublishedContent, getUsersForAdmin, updateUserRoleForAdmin, upsertAdminContent, upsertLearnerStateForUser, upsertLessonProgressForUser } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(async opts => {
      if (!opts.ctx.user) return null;
      const promoted = await db.ensureFirstAdmin?.(opts.ctx.user.id) ?? false;
      return promoted ? { ...opts.ctx.user, role: "admin" as const } : opts.ctx.user;
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  content: router({
    published: publicProcedure.query(() => getPublishedContent()),
  }),

  learner: router({
    getLessonProgress: protectedProcedure.query(({ ctx }) => getLessonProgressForUser(ctx.user.id)),
    saveLessonProgress: protectedProcedure
      .input(z.object({
        lessonId: z.string().trim().min(1).max(128),
        progress: z.number().int().min(0).max(100),
      }))
      .mutation(({ ctx, input }) => upsertLessonProgressForUser(ctx.user.id, input)),
    getState: protectedProcedure.query(({ ctx }) => getLearnerStateForUser(ctx.user.id)),
    saveState: protectedProcedure
      .input(z.object({
        stateKey: z.enum(["quiz", "projects", "study", "notes", "recent", "assessment", "nodes"]),
        payload: z.unknown(),
      }))
      .mutation(({ ctx, input }) => upsertLearnerStateForUser(ctx.user.id, input.stateKey, input.payload)),
  }),

  admin: router({
    listContent: adminProcedure.query(() => getAdminContent()),
    saveContent: adminProcedure
      .input(z.object({ contentKey: z.string().trim().min(1).max(128), payload: z.unknown() }))
      .mutation(async ({ ctx, input }) => {
        try { return await upsertAdminContent(ctx.user.id, input.contentKey, input.payload); }
        catch (error) {
          if (error instanceof z.ZodError) throw new TRPCError({ code: "BAD_REQUEST", message: "İçerik doğrulanamadı: " + error.issues.map(issue => issue.message).join(", ") });
          throw error;
        }
      }),
    listUsers: adminProcedure.query(() => getUsersForAdmin()),
    setUserRole: adminProcedure
      .input(z.object({ userId: z.number().int().positive(), role: z.enum(["user", "admin"]) }))
      .mutation(async ({ ctx, input }) => {
        try { return await updateUserRoleForAdmin(ctx.user.id, input.userId, input.role); }
        catch (error) { throw new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "Role update failed" }); }
      }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
