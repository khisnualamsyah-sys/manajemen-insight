export type PublishStatus = 'draft' | 'published';

export type OpportunityCategory =
  | 'Kompetisi dan Lomba'
  | 'Beasiswa'
  | 'Seminar dan Webinar'
  | 'Magang'
  | 'Pelatihan'
  | 'Sertifikasi'
  | 'Peluang Pengembangan Mahasiswa';

export type OpportunityLevel = 'Kampus' | 'Regional' | 'Nasional' | 'Internasional';

export type OpportunityStatus =
  | 'Segera Dibuka'
  | 'Pendaftaran Dibuka'
  | 'Segera Ditutup'
  | 'Pendaftaran Ditutup';

export type KnowledgeCategory =
  | 'Human Resource Management'
  | 'Marketing Management'
  | 'Financial Management'
  | 'Operational Management'
  | 'Business and Entrepreneurship'
  | 'Current Issues'
  | 'Academic Tips'
  | 'Career Development';

export type StudyClubCategory =
  | 'Business'
  | 'Economy'
  | 'Social Issues'
  | 'Management'
  | 'Technology';

export type ActivityStatus = 'upcoming' | 'registration_open' | 'completed';

export type SubmissionReviewStatus = 'pending_review' | 'approved' | 'rejected';

export interface Opportunity {
  id: string;
  title: string;
  slug: string;
  category: OpportunityCategory;
  organizer: string;
  description: string;
  requirements: string | null;
  level: OpportunityLevel;
  open_date: string | null;
  deadline: string | null;
  official_url: string | null;
  registration_url: string | null;
  poster_url: string | null;
  opportunity_status: OpportunityStatus;
  publish_status: PublishStatus;
  is_featured: boolean;
  is_demo?: boolean;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  slug: string;
  category: KnowledgeCategory;
  excerpt: string;
  content: string;
  author_name: string;
  cover_image_url: string | null;
  read_time_minutes: number;
  is_featured: boolean;
  publish_status: PublishStatus;
  published_at: string | null;
  is_demo?: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudyClub {
  id: string;
  title: string;
  topic_category: StudyClubCategory;
  description: string;
  discussion_issues: string | null;
  schedule_date: string | null;
  location_or_platform: string | null;
  registration_url: string | null;
  status: ActivityStatus;
  poster_url: string | null;
  documentation_urls: string[];
  discussion_summary: string | null;
  publish_status: PublishStatus;
  is_demo?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Webinar {
  id: string;
  title: string;
  theme: string;
  speaker_name: string;
  speaker_profile: string;
  speaker_photo_url: string | null;
  poster_url: string | null;
  schedule_date: string | null;
  registration_url: string | null;
  status: ActivityStatus;
  documentation_urls: string[];
  material_url: string | null;
  recording_url: string | null;
  publish_status: PublishStatus;
  is_demo?: boolean;
  created_at: string;
  updated_at: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  category: 'Deadline Kompetisi' | 'Study Club' | 'Webinar' | 'Seminar & Lainnya';
  event_date: string;
  description: string | null;
  location: string | null;
  related_url: string | null;
  publish_status: PublishStatus;
  source_type?: 'manual' | 'opportunity' | 'study_club' | 'webinar';
  source_id?: string;
  is_demo?: boolean;
  created_at: string;
}

export interface StudentSubmission {
  id: string;
  submitter_name: string | null;
  title: string;
  category: OpportunityCategory;
  description: string;
  official_source_url: string;
  registration_url: string | null;
  deadline: string | null;
  poster_url: string | null;
  review_status: SubmissionReviewStatus;
  admin_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  platform_name: string;
  tagline: string;
  department_name: string;
  organization_name: string;
  university_name: string;
  period: string;
  instagram_handle: string;
  instagram_url: string;
  whatsapp_number: string;
  whatsapp_url: string;
  contact_email: string;
  manajemen_riset_enabled: boolean;
  manajemen_riset_note: string;
}

export interface AdminUser {
  user_id: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'editor';
}