import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(user: AuthenticatedUser | null): TrpcContext {
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const user: AuthenticatedUser = {
  id: 1,
  openId: "sample-user",
  email: "sample@example.com",
  name: "Sample User",
  loginMethod: "manus",
  teamRole: null,
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

describe("learner progress router", () => {
  it("rejects lesson progress reads without an authenticated user", async () => {
    const caller = appRouter.createCaller(createContext(null));
    await expect(caller.learner.getLessonProgress()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects malformed lesson progress input before reaching persistence", async () => {
    const caller = appRouter.createCaller(createContext(user));
    await expect(caller.learner.saveLessonProgress({ lessonId: "", progress: 101 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
