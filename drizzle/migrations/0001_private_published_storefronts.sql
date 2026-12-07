DROP POLICY IF EXISTS "Published storefronts are public" ON public.published_storefronts;
REVOKE ALL ON public.published_storefronts FROM anon, authenticated;
GRANT ALL ON public.published_storefronts TO service_role;