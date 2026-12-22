-- =========================================================================
-- NEARME INDIA - FIX SUPABASE SECURITY ADVISOR ERRORS
-- Fixes:
--   1. public.owner_metrics (Security Definer View)
--   2. Safe privilege lockdown on public.spatial_ref_sys (if permitted)
--
-- Note: Your app server uses SUPABASE_SERVICE_ROLE_KEY, so /owner, /shops,
-- /news, /feed, and all API routes continue working normally.
-- =========================================================================

-- 1. Fix Security Definer View error on public.owner_metrics
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_views
        WHERE schemaname = 'public' AND viewname = 'owner_metrics'
    ) THEN
        ALTER VIEW public.owner_metrics SET (security_invoker = true);
        REVOKE ALL ON public.owner_metrics FROM PUBLIC, anon, authenticated;
        GRANT SELECT ON public.owner_metrics TO service_role;
    END IF;
END
$$;

-- 2. Safely attempt RLS / privilege lock on PostGIS system table public.spatial_ref_sys
--    (On Supabase managed Postgres, spatial_ref_sys is owned by supabase_admin and only
--    stores public map coordinate math — zero user/business data. The EXCEPTION handler
--    prevents "must be owner of table spatial_ref_sys" errors.)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_tables
        WHERE schemaname = 'public' AND tablename = 'spatial_ref_sys'
    ) THEN
        BEGIN
            REVOKE ALL ON TABLE public.spatial_ref_sys FROM anon, authenticated;
        EXCEPTION WHEN insufficient_privilege THEN
            NULL;
        END;

        BEGIN
            ALTER TABLE public.spatial_ref_sys ENABLE ROW LEVEL SECURITY;
        EXCEPTION WHEN insufficient_privilege THEN
            NULL;
        END;
    END IF;
END
$$;
