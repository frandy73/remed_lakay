-- 1. Setup Profiles table and add missing columns if they already exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add missing columns to profiles one by one (this handles cases where table exists)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ai_usage_count INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plant_scan_count INTEGER DEFAULT 0;

-- Enable RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop old policies to avoid "already exists" errors
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

-- Create/Recreate Profiles Policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (
  (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = TRUE
);
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE USING (
  (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = TRUE
);

-- 2. Setup Plants table
CREATE TABLE IF NOT EXISTS public.plants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nom_kreyol TEXT NOT NULL,
  nom_scientifique TEXT,
  nom_francais TEXT,
  famille TEXT,
  description TEXT,
  proprietes TEXT[],
  contre_indications TEXT[],
  effets_secondaires TEXT[],
  image TEXT,
  region TEXT,
  preparation TEXT,
  dosage TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.plants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view plants" ON public.plants;
DROP POLICY IF EXISTS "Admins can manage plants" ON public.plants;
CREATE POLICY "Anyone can view plants" ON public.plants FOR SELECT USING (TRUE);
CREATE POLICY "Admins can manage plants" ON public.plants FOR ALL USING (
  (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = TRUE
);

-- 3. Setup Maladies table
CREATE TABLE IF NOT EXISTS public.maladies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nom TEXT NOT NULL,
  categorie TEXT,
  symptomes TEXT[],
  causes TEXT,
  prevention TEXT,
  gravite TEXT,
  remedes_ids UUID[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.maladies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view maladies" ON public.maladies;
DROP POLICY IF EXISTS "Admins can manage maladies" ON public.maladies;
CREATE POLICY "Anyone can view maladies" ON public.maladies FOR SELECT USING (TRUE);
CREATE POLICY "Admins can manage maladies" ON public.maladies FOR ALL USING (
  (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = TRUE
);

-- 4. Utility function
CREATE OR REPLACE FUNCTION increment_usage(user_id UUID, field_name TEXT)
RETURNS VOID AS $$
BEGIN
  EXECUTE format('UPDATE public.profiles SET %I = %I + 1 WHERE id = $1', field_name, field_name)
  USING user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Setup Personal Recipes table
CREATE TABLE IF NOT EXISTS public.personal_recipes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  titre TEXT NOT NULL,
  ingredients TEXT[],
  preparasyon TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.personal_recipes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their own recipes" ON public.personal_recipes;
CREATE POLICY "Users can manage their own recipes" ON public.personal_recipes 
  FOR ALL USING (auth.uid() = user_id);
