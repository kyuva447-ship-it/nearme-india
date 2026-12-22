-- =========================================================================
-- NEARME INDIA - COMPLETE PUBLIC SCHEMA ROW-LEVEL SECURITY (RLS) LOCKDOWN
-- Fixes Supabase Security Advisor CRITICAL alert: rls_disabled_in_public
-- Safe & idempotent: Run once in Supabase SQL Editor.
--
-- Why your live site keeps working 100%:
-- Every Next.js API route & Server Component uses SUPABASE_SERVICE_ROLE_KEY
-- (server-only) after validating sessions / PINs, which safely bypasses RLS.
-- Locking down anon/authenticated blocks all unauthorized public API access.
-- =========================================================================

-- 1. Enable RLS on EVERY app table in the public schema (safely skips PostGIS
--    system tables like spatial_ref_sys owned by supabase_admin)
DO $$
DECLARE
    tbl RECORD;
BEGIN
    FOR tbl IN
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename NOT IN ('spatial_ref_sys', 'geometry_columns', 'geography_columns')
    LOOP
        BEGIN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
            EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated;', tbl.tablename);
        EXCEPTION WHEN insufficient_privilege THEN
            -- Skip Supabase extension-owned system tables safely
            NULL;
        END;
    END LOOP;
END
$$;

-- 2. Drop overly permissive anon/public policies so private columns
--    (phone numbers, wallet balances, OTPs, transactions, leads) cannot be
--    read, edited, or deleted directly via the public Supabase URL / anon key
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename NOT IN ('spatial_ref_sys', 'geometry_columns', 'geography_columns')
    LOOP
        BEGIN
            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, pol.tablename);
        EXCEPTION WHEN insufficient_privilege THEN
            NULL;
        END;
    END LOOP;
END
$$;

-- 3. Lock down SECURITY DEFINER RPC functions so only server-side service_role can call them
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = 'unlock_merchant_lead'
    ) THEN
        REVOKE EXECUTE ON FUNCTION public.unlock_merchant_lead(TEXT, UUID) FROM PUBLIC, anon, authenticated;
        GRANT EXECUTE ON FUNCTION public.unlock_merchant_lead(TEXT, UUID) TO service_role;
    END IF;
END
$$;

-- 4. Ensure reporting views respect caller permissions (fixes security_definer_view error)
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
