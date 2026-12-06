REVOKE INSERT, UPDATE, DELETE ON public.community_posts FROM PUBLIC, anon, authenticated;
GRANT INSERT (body) ON public.community_posts TO anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.community_post_likes FROM PUBLIC, anon, authenticated;
GRANT INSERT (post_id, visitor_id) ON public.community_post_likes TO anon, authenticated;