import { z } from "zod";

export const COMMUNITY_POST_MAX_LENGTH = 280;

export const communityPostSchema = z.object({
  body: z.string().trim().min(1).max(COMMUNITY_POST_MAX_LENGTH),
});