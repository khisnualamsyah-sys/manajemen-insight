import { useEffect } from 'react';
import {
  ActivityStatus,
  KnowledgeCategory,
  OpportunityCategory,
  OpportunityLevel,
  OpportunityStatus,
  StudyClubCategory,
} from '../types/database';

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'Kompetisi dan Lomba',
  'Beasiswa',
  'Seminar dan Webinar',
  'Magang',
  'Pelatihan',
  'Sertifikasi',
  'Peluang Pengembangan Mahasiswa',
];

export const OPPORTUNITY_LEVELS: OpportunityLevel[] = [
  'Kampus',
  'Regional',
  'Nasional',
  'Internasional',
];

export const OPPORTUNITY_STATUSES: OpportunityStatus[] = [
  'Segera Dibuka',
  'Pendaftaran Dibuka',
  'Segera Ditutup',
  'Pendaftaran Ditutup',
];

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Human Resource Management',
  'Marketing Management',
  'Financial Management',
  'Operational Management',
  'Business and Entrepreneurship',
  'Current Issues',
  'Academic Tips',
  'Career Development',
];

export const STUDY_CLUB_CATEGORIES: StudyClubCategory[] = [
  'Business',
  'Economy',
  'Social Issues',
  'Management',
  'Technology',
];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatDateID(dateStr: string | null | undefined, withTime = false): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';

  const options: Intl.DateTimeFormatOptions = withTime
    ? { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'long', year: 'numeric' };

  return new Intl.DateTimeFormat('id-ID', options).format(date);
}

export function getDaysRemaining(deadline: string | null | undefined): number | null {
  if (!deadline) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return null;
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildWhatsAppShareUrl(params: {
  title: string;
  organizer?: string;
  deadline?: string | null;
  url: string;
}): string {
  const lines = [
    `*MANAJEMEN INSIGHT — Info Peluang Mahasiswa*`,
    ``,
    `*${params.title}*`,
    params.organizer ? `Penyelenggara: ${params.organizer}` : '',
    params.deadline ? `Batas Pendaftaran: ${formatDateID(params.deadline)}` : '',
    ``,
    `Detail selengkapnya:`,
    params.url,
  ].filter(Boolean);

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function getOpportunityStatusTone(status: OpportunityStatus): 'navy' | 'maroon' | 'neutral' | 'success' {
  switch (status) {
    case 'Pendaftaran Dibuka':
      return 'success';
    case 'Segera Ditutup':
      return 'maroon';
    case 'Segera Dibuka':
      return 'navy';
    default:
      return 'neutral';
  }
}

export function getActivityStatusLabel(status: ActivityStatus): string {
  switch (status) {
    case 'upcoming':
      return 'Upcoming';
    case 'registration_open':
      return 'Registration Open';
    case 'completed':
      return 'Completed';
  }
}

export function usePageMetadata(title: string, description?: string) {
  useEffect(() => {
    document.title = `${title} | MANAJEMEN INSIGHT`;
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', description);
    }
  }, [title, description]);
}