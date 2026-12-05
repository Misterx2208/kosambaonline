DROP POLICY "Anyone can read community post likes" ON public.community_post_likes;
REVOKE SELECT ON public.community_post_likes FROM anon, authenticated;