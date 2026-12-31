BEGIN;

-- ==================================================
-- 1. CREATE PROFILES TABLE
-- ==================================================

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    username TEXT UNIQUE,
    display_name TEXT,
    avatar_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT username_format CHECK (
        username ~ '^[a-z0-9_]{3,24}$'
    ),

    CONSTRAINT display_name_length CHECK (
        char_length(display_name) BETWEEN 1 AND 80
    )
);


-- ==================================================
-- 2. ENABLE ROW LEVEL SECURITY
-- ==================================================

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;


-- ==================================================
-- 3. CONFIGURE TABLE PERMISSIONS
-- ==================================================

REVOKE ALL ON public.profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.profiles
TO authenticated;

GRANT UPDATE (username, display_name, avatar_url)
ON public.profiles TO authenticated;


-- ==================================================
-- 4. CREATE RLS POLICIES
-- ==================================================

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = id);


-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);


-- ==================================================
-- 5. AUTOMATIC PROFILE CREATION
-- ==================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id)
    VALUES (NEW.id);

    RETURN NEW;
END;
$$;


REVOKE EXECUTE ON FUNCTION public.handle_new_user()
FROM PUBLIC, anon, authenticated;


CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- ==================================================
-- 6. AUTOMATIC UPDATED_AT TIMESTAMP
-- ==================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


CREATE TRIGGER on_profile_updated
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ==================================================
-- 7. CREATE PROFILES FOR ANY EXISTING USERS
-- ==================================================

INSERT INTO public.profiles (id)
SELECT id FROM auth.users
ON CONFLICT (id) DO NOTHING;


COMMIT;