import { Heart, Send, UsersRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { COMMUNITY_POST_MAX_LENGTH, communityPostSchema } from "@/lib/community-board";

type CommunityPost = Tables<"community_posts">;

const visitorIdKey = "kosamba-community-visitor-id";
const likedPostIdsKey = "kosamba-community-liked-posts";
const visitorIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getVisitorId() {
  let savedId = "";
  try {
    savedId = window.localStorage.getItem(visitorIdKey) ?? "";
  } catch {
    // Keep an in-memory visitor ID when browser storage is unavailable.
  }

  if (visitorIdPattern.test(savedId)) return savedId;

  const visitorId = window.crypto.randomUUID();
  try {
    window.localStorage.setItem(visitorIdKey, visitorId);
  } catch {
    // Likes still work for this visit when browser storage is unavailable.
  }
  return visitorId;
}

function getLikedPostIds() {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(likedPostIdsKey) ?? "[]");
    if (Array.isArray(stored)) return stored.filter((id): id is string => typeof id === "string");
  } catch {
    // A malformed saved list should not prevent the board from loading.
  }
  return [];
}

function formatPostDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export function CommunityBoard({ initialPosts }: { initialPosts: CommunityPost[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [body, setBody] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(() => new Set());
  const [savingPost, setSavingPost] = useState(false);
  const [likingPostId, setLikingPostId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const currentVisitorId = getVisitorId();
    setVisitorId(currentVisitorId);
    setLikedPostIds(new Set(getLikedPostIds()));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = communityPostSchema.safeParse({ body });
    if (!parsed.success) {
      setMessage("Write a short note before posting.");
      return;
    }

    setSavingPost(true);
    setMessage("");
    try {
      const { data, error } = await supabase
        .from("community_posts")
        .insert({ body: parsed.data.body })
        .select("*")
        .single();
      if (error || !data) throw new Error("Post could not be saved.");
      setPosts((current) => [data, ...current]);
      setBody("");
      setMessage("Your note is on the board.");
    } catch {
      setMessage("Could not post your note. Please try again.");
    } finally {
      setSavingPost(false);
    }
  }

  async function handleLike(post: CommunityPost) {
    if (!visitorId || likedPostIds.has(post.id)) return;
    setLikingPostId(post.id);
    setMessage("");
    try {
      const { error } = await supabase
        .from("community_post_likes")
        .insert({ post_id: post.id, visitor_id: visitorId });
      if (error && error.code !== "23505") throw new Error("Like could not be saved.");

      const updatedLikedPostIds = new Set(likedPostIds).add(post.id);
      setLikedPostIds(updatedLikedPostIds);
      try {
        window.localStorage.setItem(likedPostIdsKey, JSON.stringify([...updatedLikedPostIds]));
      } catch {
        // The database still protects this visitor ID from a duplicate like.
      }
      const { data } = await supabase
        .from("community_posts")
        .select("like_count")
        .eq("id", post.id)
        .single();
      if (data) {
        setPosts((current) => current.map((item) => item.id === post.id ? { ...item, like_count: data.like_count } : item));
      }
    } catch {
      setMessage("Could not save your like. Please try again.");
    } finally {
      setLikingPostId("");
    }
  }

  return (
    <section id="community" className="border-y border-border bg-secondary/35 py-14 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(15rem,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <div className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <UsersRound className="size-5" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Kosamba community</p>
          <h2 className="mt-2 font-display text-3xl font-bold">Notice board</h2>
          <p className="mt-3 max-w-sm leading-7 text-muted-foreground">
            Leave a thought, a recommendation, or a note for the neighbourhood.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 border-t border-border pt-5">
            <label htmlFor="community-note" className="text-sm font-semibold">Your note</label>
            <Textarea
              id="community-note"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={COMMUNITY_POST_MAX_LENGTH}
              rows={4}
              placeholder="What would you like to share?"
              className="mt-2 min-h-28 resize-y bg-background"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs tabular-nums text-muted-foreground">{body.length}/{COMMUNITY_POST_MAX_LENGTH}</span>
              <Button type="submit" disabled={savingPost || body.trim().length === 0}>
                {savingPost ? "Posting…" : "Post note"} <Send />
              </Button>
            </div>
            {message && <p role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">{message}</p>}
          </form>
        </div>

        <div aria-label="Community posts" className="min-w-0">
          {posts.length > 0 ? (
            <div className="grid gap-3">
              {posts.map((post) => {
                const liked = likedPostIds.has(post.id);
                return (
                  <article key={post.id} className="rounded-md border border-border bg-card px-4 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
                        <UsersRound className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">Kosamba visitor</p>
                        <time dateTime={post.created_at} className="text-xs text-muted-foreground">{formatPostDate(post.created_at)}</time>
                      </div>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap break-words leading-7">{post.body}</p>
                    <div className="mt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant={liked ? "secondary" : "ghost"}
                        aria-label={`${liked ? "Liked" : "Like"} post, ${post.like_count} likes`}
                        aria-pressed={liked}
                        disabled={!visitorId || liked || Boolean(likingPostId)}
                        onClick={() => void handleLike(post)}
                      >
                        <Heart className={liked ? "fill-current" : ""} />
                        {post.like_count} {post.like_count === 1 ? "like" : "likes"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="border-y border-border py-10">
              <p className="font-display text-xl font-semibold">A fresh page</p>
              <p className="mt-2 text-sm text-muted-foreground">Be the first to leave a note for the community.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}