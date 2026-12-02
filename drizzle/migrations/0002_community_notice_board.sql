CREATE TABLE public.community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 280),
  like_count integer NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.community_posts TO anon, authenticated;
GRANT INSERT (body) ON public.community_posts TO anon, authenticated;
GRANT ALL ON public.community_posts TO service_role;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read community posts" ON public.community_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create community posts" ON public.community_posts FOR INSERT TO anon, authenticated WITH CHECK (char_length(btrim(body)) BETWEEN 1 AND 280);

CREATE TABLE public.community_post_likes (
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  visitor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, visitor_id)
);
GRANT SELECT ON public.community_post_likes TO anon, authenticated;
GRANT INSERT (post_id, visitor_id) ON public.community_post_likes TO anon, authenticated;
GRANT ALL ON public.community_post_likes TO service_role;
ALTER TABLE public.community_post_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read community post likes" ON public.community_post_likes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can like community posts" ON public.community_post_likes FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE FUNCTION public.increment_community_post_likes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE public.community_posts
  SET like_count = like_count + 1
  WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.increment_community_post_likes() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER community_post_like_added
AFTER INSERT ON public.community_post_likes
FOR EACH ROW
EXECUTE FUNCTION public.increment_community_post_likes();