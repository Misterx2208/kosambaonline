import { describe, expect, it } from "vitest";

import { COMMUNITY_POST_MAX_LENGTH, communityPostSchema } from "@/lib/community-board";

describe("community board post limits", () => {
  it("accepts posts up to 280 characters and rejects longer posts", () => {
    expect(communityPostSchema.safeParse({ body: "x".repeat(COMMUNITY_POST_MAX_LENGTH) }).success).toBe(true);
    expect(communityPostSchema.safeParse({ body: "x".repeat(COMMUNITY_POST_MAX_LENGTH + 1) }).success).toBe(false);
  });

  it("rejects blank posts", () => {
    expect(communityPostSchema.safeParse({ body: "   " }).success).toBe(false);
  });
});