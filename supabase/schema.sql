CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS public.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN (
    'Kompetisi dan Lomba',
    'Beasiswa',
    'Seminar dan Webinar',
    'Magang',
    'Pelatihan',
    'Sertifikasi',
    'Peluang Pengembangan Mahasiswa'
  )),
  organizer TEXT NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT,
  level TEXT NOT NULL CHECK (level IN ('Kampus', 'Regional', 'Nasional', 'Internasional')),
  open_date DATE,
  deadline DATE,
  official_url TEXT,
  registration_url TEXT,
  poster_url TEXT,
  opportunity_status TEXT NOT NULL DEFAULT 'Pendaftaran Dibuka' CHECK (opportunity_status IN (
    'Segera Dibuka',
    'Pendaftaran Dibuka',
    'Segera Ditutup',
    'Pendaftaran Ditutup'
  )),
  publish_status TEXT NOT NULL DEFAULT 'draft' CHECK (publish_status IN ('draft', 'published')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_opportunities_updated_at
  BEFORE UPDATE ON public.opportunities
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.knowledge_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN (
    'Human Resource Management',
    'Marketing Management',
    'Financial Management',
    'Operational Management',
    'Business and Entrepreneurship',
    'Current Issues',
    'Academic Tips',
    'Career Development'
  )),
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL,
  cover_image_url TEXT,
  read_time_minutes INTEGER NOT NULL DEFAULT 4 CHECK (read_time_minutes > 0),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  publish_status TEXT NOT NULL DEFAULT 'draft' CHECK (publish_status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_knowledge_updated_at
  BEFORE UPDATE ON public.knowledge_articles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.study_clubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  topic_category TEXT NOT NULL CHECK (topic_category IN (
    'Business',
    'Economy',
    'Social Issues',
    'Management',
    'Technology'
  )),
  description TEXT NOT NULL,
  discussion_issues TEXT,
  schedule_date TIMESTAMPTZ,
  location_or_platform TEXT,
  registration_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'registration_open', 'completed')),
  poster_url TEXT,
  documentation_urls TEXT[] DEFAULT '{}',
  discussion_summary TEXT,
  publish_status TEXT NOT NULL DEFAULT 'draft' CHECK (publish_status IN ('draft', 'published')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_study_clubs_updated_at
  BEFORE UPDATE ON public.study_clubs
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.webinars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  theme TEXT NOT NULL,
  speaker_name TEXT NOT NULL,
  speaker_profile TEXT NOT NULL,
  speaker_photo_url TEXT,
  poster_url TEXT,
  schedule_date TIMESTAMPTZ,
  registration_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'registration_open', 'completed')),
  documentation_urls TEXT[] DEFAULT '{}',
  material_url TEXT,
  recording_url TEXT,
  publish_status TEXT NOT NULL DEFAULT 'draft' CHECK (publish_status IN ('draft', 'published')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_webinars_updated_at
  BEFORE UPDATE ON public.webinars
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Deadline Kompetisi',
    'Study Club',
    'Webinar',
    'Seminar & Lainnya'
  )),
  event_date DATE NOT NULL,
  description TEXT,
  location TEXT,
  related_url TEXT,
  publish_status TEXT NOT NULL DEFAULT 'draft' CHECK (publish_status IN ('draft', 'published')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_calendar_events_updated_at
  BEFORE UPDATE ON public.calendar_events
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.student_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submitter_name TEXT,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Kompetisi dan Lomba',
    'Beasiswa',
    'Seminar dan Webinar',
    'Magang',
    'Pelatihan',
    'Sertifikasi',
    'Peluang Pengembangan Mahasiswa'
  )),
  description TEXT NOT NULL,
  official_source_url TEXT NOT NULL,
  registration_url TEXT,
  deadline DATE,
  poster_url TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (review_status IN ('pending_review', 'approved', 'rejected')),
  admin_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  platform_name TEXT NOT NULL DEFAULT 'MANAJEMEN INSIGHT',
  tagline TEXT NOT NULL DEFAULT 'Explore Knowledge. Discover Opportunities. Create Impact.',
  department_name TEXT NOT NULL DEFAULT 'Departemen Keilmuan',
  organization_name TEXT NOT NULL DEFAULT 'Himpunan Mahasiswa Program Studi Manajemen',
  university_name TEXT NOT NULL DEFAULT 'Universitas Sunan Gresik',
  period TEXT NOT NULL DEFAULT '2026/2027',
  instagram_handle TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  whatsapp_number TEXT DEFAULT '',
  whatsapp_url TEXT DEFAULT '',
  contact_email TEXT DEFAULT '',
  manajemen_riset_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  manajemen_riset_note TEXT DEFAULT 'Program Manajemen Riset masih dalam tahap pertimbangan dan persiapan pengurus.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webinars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can read own profile"
  ON public.admin_users FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Public read published opportunities"
  ON public.opportunities FOR SELECT
  USING (publish_status = 'published' OR public.is_admin());

CREATE POLICY "Public read published articles"
  ON public.knowledge_articles FOR SELECT
  USING (publish_status = 'published' OR public.is_admin());

CREATE POLICY "Public read published study clubs"
  ON public.study_clubs FOR SELECT
  USING (publish_status = 'published' OR public.is_admin());

CREATE POLICY "Public read published webinars"
  ON public.webinars FOR SELECT
  USING (publish_status = 'published' OR public.is_admin());

CREATE POLICY "Public read published calendar events"
  ON public.calendar_events FOR SELECT
  USING (publish_status = 'published' OR public.is_admin());

CREATE POLICY "Public read site settings"
  ON public.site_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin full write opportunities"
  ON public.opportunities FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full write articles"
  ON public.knowledge_articles FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full write study clubs"
  ON public.study_clubs FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full write webinars"
  ON public.webinars FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin full write calendar events"
  ON public.calendar_events FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin update site settings"
  ON public.site_settings FOR UPDATE
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public insert submission as pending_review"
  ON public.student_submissions FOR INSERT
  WITH CHECK (review_status = 'pending_review');

CREATE POLICY "Admin full access submissions"
  ON public.student_submissions FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

INSERT INTO storage.buckets (id, name, public)
VALUES ('manajemen-insight-media', 'manajemen-insight-media', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'manajemen-insight-media');

CREATE POLICY "Admin upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'manajemen-insight-media' AND (public.is_admin() OR (storage.foldername(name))[1] = 'submissions'));

CREATE POLICY "Admin delete media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'manajemen-insight-media' AND public.is_admin());