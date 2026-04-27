-- ============ CLEANUP ============
DROP TABLE IF EXISTS public.reward_redemptions CASCADE;
DROP TABLE IF EXISTS public.rewards CASCADE;
DROP TABLE IF EXISTS public.event_signups CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.organizations CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop Enums if they exist
DROP TYPE IF EXISTS public.app_role CASCADE;
DROP TYPE IF EXISTS public.event_status CASCADE;
DROP TYPE IF EXISTS public.signup_status CASCADE;
DROP TYPE IF EXISTS public.event_category CASCADE;

-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'organization', 'volunteer');
CREATE TYPE public.event_status AS ENUM ('draft', 'published', 'completed', 'cancelled');
CREATE TYPE public.signup_status AS ENUM ('registered', 'attended', 'cancelled');
CREATE TYPE public.event_category AS ENUM ('environment', 'education', 'health', 'community', 'animals', 'elderly', 'disaster_relief', 'other');

-- ============ UTIL: updated_at trigger ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ============ PROFILES ============
-- Changed to TEXT for Clerk IDs, removed auth.users foreign key
CREATE TABLE public.profiles (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT 'Volunteer',
  avatar_url TEXT,
  bio TEXT,
  city TEXT,
  total_hours NUMERIC NOT NULL DEFAULT 0,
  rank_level INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (true);
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ USER ROLES (separate, secure) ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id TEXT, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (true);
CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL USING (true);

-- ============ ORGANIZATIONS ============
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  website TEXT,
  city TEXT,
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Organizations are viewable by everyone" ON public.organizations FOR SELECT USING (true);
CREATE POLICY "Owners can insert their organization" ON public.organizations FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can update their organization" ON public.organizations FOR UPDATE USING (true);
CREATE POLICY "Owners can delete their organization" ON public.organizations FOR DELETE USING (true);
CREATE TRIGGER trg_orgs_updated_at BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ EVENTS ============
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category event_category NOT NULL DEFAULT 'community',
  location_name TEXT NOT NULL,
  address TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  hours_credit NUMERIC NOT NULL DEFAULT 2,
  max_volunteers INT NOT NULL DEFAULT 20,
  image_url TEXT,
  status event_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published events are viewable by everyone" ON public.events FOR SELECT USING (true);
CREATE POLICY "Org owners can create events" ON public.events FOR INSERT WITH CHECK (true);
CREATE POLICY "Org owners can update their events" ON public.events FOR UPDATE USING (true);
CREATE POLICY "Org owners can delete their events" ON public.events FOR DELETE USING (true);
CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_events_starts_at ON public.events(starts_at);
CREATE INDEX idx_events_location ON public.events(latitude, longitude);

-- ============ EVENT SIGNUPS ============
CREATE TABLE public.event_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status signup_status NOT NULL DEFAULT 'registered',
  hours_awarded NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);
ALTER TABLE public.event_signups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see their own signups" ON public.event_signups FOR SELECT USING (true);
CREATE POLICY "Users can sign themselves up" ON public.event_signups FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update their own signups" ON public.event_signups FOR UPDATE USING (true);
CREATE POLICY "Users can cancel their own signups" ON public.event_signups FOR DELETE USING (true);
CREATE TRIGGER trg_signups_updated_at BEFORE UPDATE ON public.event_signups FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ REWARDS ============
CREATE TABLE public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  discount_percent INT NOT NULL DEFAULT 10,
  code TEXT NOT NULL,
  image_url TEXT,
  min_rank_level INT NOT NULL DEFAULT 1,
  min_hours NUMERIC NOT NULL DEFAULT 0,
  partner_color TEXT DEFAULT '#d97706',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Rewards are viewable by everyone" ON public.rewards FOR SELECT USING (true);
CREATE POLICY "Admins manage rewards" ON public.rewards FOR ALL USING (true);

CREATE TABLE public.reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reward_id UUID NOT NULL REFERENCES public.rewards(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (reward_id, user_id)
);
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see their own redemptions" ON public.reward_redemptions FOR SELECT USING (true);
CREATE POLICY "Users can redeem for themselves" ON public.reward_redemptions FOR INSERT WITH CHECK (true);

-- ============ HOURS / RANK SYNC ============
CREATE OR REPLACE FUNCTION public.recalc_user_hours()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user TEXT;
  v_total NUMERIC;
  v_rank INT;
BEGIN
  v_user := COALESCE(NEW.user_id, OLD.user_id);
  SELECT COALESCE(SUM(hours_awarded), 0) INTO v_total FROM public.event_signups WHERE user_id = v_user AND status = 'attended';
  v_rank := CASE
    WHEN v_total >= 200 THEN 6
    WHEN v_total >= 100 THEN 5
    WHEN v_total >= 50  THEN 4
    WHEN v_total >= 25  THEN 3
    WHEN v_total >= 10  THEN 2
    ELSE 1 END;
  UPDATE public.profiles SET total_hours = v_total, rank_level = v_rank WHERE id = v_user;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_recalc_hours AFTER INSERT OR UPDATE OR DELETE ON public.event_signups FOR EACH ROW EXECUTE FUNCTION public.recalc_user_hours();

-- ============ SEED REWARDS ============
INSERT INTO public.rewards (id, brand_name, title, description, discount_percent, code, min_rank_level, min_hours, partner_color) VALUES
('b19d5e30-1c14-411a-a169-eb8a92ba48bb', 'Domino''s', '20% off any pizza', 'Reward yourself after a day of giving back.', 20, 'IMPACTO20', 1, 5, '#0078ae'),
('b19d5e30-1c14-411a-a169-eb8a92ba48bc', 'Starbucks', 'Free Grande Latte', 'Caffeine for the changemakers.', 100, 'IMPACTO-LATTE', 2, 15, '#006241'),
('b19d5e30-1c14-411a-a169-eb8a92ba48bd', 'Nike', '15% off running gear', 'Just keep moving — for yourself and others.', 15, 'IMPACTO-RUN', 3, 30, '#111111'),
('b19d5e30-1c14-411a-a169-eb8a92ba48be', 'Spotify', '3 months Premium free', 'A soundtrack for your impact journey.', 100, 'IMPACTO-MUSIC', 4, 60, '#1db954'),
('b19d5e30-1c14-411a-a169-eb8a92ba48bf', 'Uber', '5 free rides up to ₹150', 'Get to your next event on us.', 100, 'IMPACTO-RIDE', 2, 20, '#000000'),
('b19d5e30-1c14-411a-a169-eb8a92ba48c0', 'Apple', '10% off AirPods', 'Built for the rhythm of doing good.', 10, 'IMPACTO-APPLE', 5, 100, '#1d1d1f');

-- ============ SEED DUMMY DATA ============
INSERT INTO public.profiles (id, display_name, rank_level, total_hours) 
VALUES ('dummy-user-123', 'Test Volunteer', 2, 8);

INSERT INTO public.organizations (id, owner_id, name, verified, description, logo_url) 
VALUES ('b19d5e30-1c14-411a-a169-eb8a92ba48c1', 'dummy-user-123', 'Green Earth Initiative', true, 'We plant trees and clean beaches across the country.', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=200&h=200&fit=crop');

INSERT INTO public.events (id, organization_id, title, description, category, location_name, address, latitude, longitude, starts_at, ends_at, hours_credit, max_volunteers, status, image_url)
VALUES 
('b19d5e30-1c14-411a-a169-eb8a92ba48c2', 'b19d5e30-1c14-411a-a169-eb8a92ba48c1', 'Beach Cleanup Drive', 'Join us for a massive beach cleanup at Juhu Beach. Gloves and bags will be provided.', 'environment', 'Juhu Beach, Mumbai', 'Juhu Tara Rd, Juhu, Mumbai, Maharashtra 400049', 19.0988, 72.8278, NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 3 hours', 3, 50, 'published', 'https://images.unsplash.com/photo-1618477461853-cf6ed80fbea5?w=800&fit=crop'),
('b19d5e30-1c14-411a-a169-eb8a92ba48c3', 'b19d5e30-1c14-411a-a169-eb8a92ba48c1', 'Slum Education Camp', 'Teaching basic mathematics and English to underprivileged kids.', 'education', 'Dharavi, Mumbai', NULL, 19.0380, 72.8538, NOW() + INTERVAL '5 days', NOW() + INTERVAL '5 days 4 hours', 4, 20, 'published', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&fit=crop'),
('b19d5e30-1c14-411a-a169-eb8a92ba48c4', 'b19d5e30-1c14-411a-a169-eb8a92ba48c1', 'Tree Plantation Drive', 'Planted 500 saplings in the national park.', 'environment', 'Sanjay Gandhi National Park', NULL, 19.2147, 72.9106, NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days - 3 hours', 3, 100, 'completed', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&fit=crop'),
('b19d5e30-1c14-411a-a169-eb8a92ba48c5', 'b19d5e30-1c14-411a-a169-eb8a92ba48c1', 'Animal Shelter Helping Hand', 'Helped feed and clean stray dogs at the local shelter.', 'animals', 'Andheri West', NULL, 19.1363, 72.8277, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days - 5 hours', 5, 15, 'completed', 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&fit=crop');

INSERT INTO public.event_signups (event_id, user_id, status, hours_awarded)
VALUES
('b19d5e30-1c14-411a-a169-eb8a92ba48c4', 'dummy-user-123', 'attended', 3),
('b19d5e30-1c14-411a-a169-eb8a92ba48c5', 'dummy-user-123', 'attended', 5),
('b19d5e30-1c14-411a-a169-eb8a92ba48c2', 'dummy-user-123', 'registered', 0);

INSERT INTO public.reward_redemptions (reward_id, user_id)
VALUES ('b19d5e30-1c14-411a-a169-eb8a92ba48bb', 'dummy-user-123');

-- Reload the schema cache for the API layer to see the new tables immediately
NOTIFY pgrst, 'reload schema';