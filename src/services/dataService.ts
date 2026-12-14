import {
  DEMO_ARTICLES,
  DEMO_CALENDAR_EVENTS,
  DEMO_OPPORTUNITIES,
  DEMO_SITE_SETTINGS,
  DEMO_STUDY_CLUBS,
  DEMO_SUBMISSIONS,
  DEMO_WEBINARS,
} from '../data/demoData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { slugify } from '../lib/utils';
import {
  CalendarEventItem,
  KnowledgeArticle,
  Opportunity,
  SiteSettings,
  StudentSubmission,
  StudyClub,
  Webinar,
} from '../types/database';

const STORAGE_KEY = 'manajemen_insight_demo_store_v1';

interface DemoStore {
  opportunities: Opportunity[];
  articles: KnowledgeArticle[];
  studyClubs: StudyClub[];
  webinars: Webinar[];
  calendarEvents: CalendarEventItem[];
  submissions: StudentSubmission[];
  settings: SiteSettings;
}

function getDemoStore(): DemoStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoStore;
  } catch {
    // ignore
  }
  const initial: DemoStore = {
    opportunities: DEMO_OPPORTUNITIES,
    articles: DEMO_ARTICLES,
    studyClubs: DEMO_STUDY_CLUBS,
    webinars: DEMO_WEBINARS,
    calendarEvents: DEMO_CALENDAR_EVENTS,
    submissions: DEMO_SUBMISSIONS,
    settings: DEMO_SITE_SETTINGS,
  };
  saveDemoStore(initial);
  return initial;
}

function saveDemoStore(store: DemoStore) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export async function uploadMediaFile(
  file: File,
  folder: 'posters' | 'articles' | 'submissions' | 'webinars'
): Promise<string> {
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Ukuran file maksimal 4 MB.');
  }

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('manajemen-insight-media').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('manajemen-insight-media').getPublicUrl(path);
    return data.publicUrl;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  return getDemoStore().settings;
}

export async function updateSiteSettings(payload: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .update(payload)
      .eq('id', 1)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  const store = getDemoStore();
  store.settings = { ...store.settings, ...payload };
  saveDemoStore(store);
  return store.settings;
}

export async function fetchOpportunities(includeDrafts = false): Promise<Opportunity[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('opportunities').select('*').order('created_at', { ascending: false });
    if (!includeDrafts) query = query.eq('publish_status', 'published');
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as Opportunity[];
  }
  const items = getDemoStore().opportunities;
  return includeDrafts ? items : items.filter((i) => i.publish_status === 'published');
}

export async function fetchOpportunityBySlugOrId(identifier: string): Promise<Opportunity | null> {
  if (isSupabaseConfigured && supabase) {
    const { data: bySlug } = await supabase
      .from('opportunities')
      .select('*')
      .eq('slug', identifier)
      .maybeSingle();
    if (bySlug) return bySlug as Opportunity;

    const { data: byId } = await supabase
      .from('opportunities')
      .select('*')
      .eq('id', identifier)
      .maybeSingle();
    return (byId as Opportunity) ?? null;
  }
  return getDemoStore().opportunities.find((o) => o.slug === identifier || o.id === identifier) ?? null;
}

export async function upsertOpportunity(
  payload: Omit<Opportunity, 'id' | 'slug' | 'created_at' | 'updated_at'> & { id?: string; slug?: string }
): Promise<Opportunity> {
  const now = new Date().toISOString();
  const baseSlug = payload.slug?.trim() || `${slugify(payload.title)}-${Date.now().toString(36).slice(-4)}`;

  if (isSupabaseConfigured && supabase) {
    if (payload.id) {
      const { data, error } = await supabase
        .from('opportunities')
        .update({ ...payload, slug: baseSlug })
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Opportunity;
    }
    const { data, error } = await supabase
      .from('opportunities')
      .insert({ ...payload, slug: baseSlug })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Opportunity;
  }

  const store = getDemoStore();
  if (payload.id) {
    const idx = store.opportunities.findIndex((i) => i.id === payload.id);
    if (idx !== -1) {
      store.opportunities[idx] = {
        ...store.opportunities[idx],
        ...payload,
        slug: baseSlug,
        updated_at: now,
      };
      saveDemoStore(store);
      return store.opportunities[idx];
    }
  }
  const created: Opportunity = {
    ...payload,
    id: generateId('opp'),
    slug: baseSlug,
    is_demo: true,
    created_at: now,
    updated_at: now,
  };
  store.opportunities.unshift(created);
  saveDemoStore(store);
  return created;
}

export async function deleteOpportunity(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('opportunities').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = getDemoStore();
  store.opportunities = store.opportunities.filter((i) => i.id !== id);
  saveDemoStore(store);
}

export async function fetchArticles(includeDrafts = false): Promise<KnowledgeArticle[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('knowledge_articles').select('*').order('created_at', { ascending: false });
    if (!includeDrafts) query = query.eq('publish_status', 'published');
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as KnowledgeArticle[];
  }
  const items = getDemoStore().articles;
  return includeDrafts ? items : items.filter((a) => a.publish_status === 'published');
}

export async function fetchArticleBySlugOrId(identifier: string): Promise<KnowledgeArticle | null> {
  if (isSupabaseConfigured && supabase) {
    const { data: bySlug } = await supabase
      .from('knowledge_articles')
      .select('*')
      .eq('slug', identifier)
      .maybeSingle();
    if (bySlug) return bySlug as KnowledgeArticle;

    const { data: byId } = await supabase
      .from('knowledge_articles')
      .select('*')
      .eq('id', identifier)
      .maybeSingle();
    return (byId as KnowledgeArticle) ?? null;
  }
  return getDemoStore().articles.find((a) => a.slug === identifier || a.id === identifier) ?? null;
}

export async function upsertArticle(
  payload: Omit<KnowledgeArticle, 'id' | 'slug' | 'created_at' | 'updated_at'> & {
    id?: string;
    slug?: string;
  }
): Promise<KnowledgeArticle> {
  const now = new Date().toISOString();
  const baseSlug = payload.slug?.trim() || `${slugify(payload.title)}-${Date.now().toString(36).slice(-4)}`;
  const publishedAt = payload.publish_status === 'published' ? payload.published_at || now : null;

  if (isSupabaseConfigured && supabase) {
    if (payload.id) {
      const { data, error } = await supabase
        .from('knowledge_articles')
        .update({ ...payload, slug: baseSlug, published_at: publishedAt })
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as KnowledgeArticle;
    }
    const { data, error } = await supabase
      .from('knowledge_articles')
      .insert({ ...payload, slug: baseSlug, published_at: publishedAt })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as KnowledgeArticle;
  }

  const store = getDemoStore();
  if (payload.id) {
    const idx = store.articles.findIndex((i) => i.id === payload.id);
    if (idx !== -1) {
      store.articles[idx] = {
        ...store.articles[idx],
        ...payload,
        slug: baseSlug,
        published_at: publishedAt,
        updated_at: now,
      };
      saveDemoStore(store);
      return store.articles[idx];
    }
  }
  const created: KnowledgeArticle = {
    ...payload,
    id: generateId('art'),
    slug: baseSlug,
    published_at: publishedAt,
    is_demo: true,
    created_at: now,
    updated_at: now,
  };
  store.articles.unshift(created);
  saveDemoStore(store);
  return created;
}

export async function deleteArticle(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('knowledge_articles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = getDemoStore();
  store.articles = store.articles.filter((i) => i.id !== id);
  saveDemoStore(store);
}

export async function fetchStudyClubs(includeDrafts = false): Promise<StudyClub[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('study_clubs').select('*').order('created_at', { ascending: false });
    if (!includeDrafts) query = query.eq('publish_status', 'published');
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as StudyClub[];
  }
  const items = getDemoStore().studyClubs;
  return includeDrafts ? items : items.filter((s) => s.publish_status === 'published');
}

export async function upsertStudyClub(
  payload: Omit<StudyClub, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<StudyClub> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    if (payload.id) {
      const { data, error } = await supabase
        .from('study_clubs')
        .update(payload)
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as StudyClub;
    }
    const { data, error } = await supabase.from('study_clubs').insert(payload).select().single();
    if (error) throw new Error(error.message);
    return data as StudyClub;
  }
  const store = getDemoStore();
  if (payload.id) {
    const idx = store.studyClubs.findIndex((i) => i.id === payload.id);
    if (idx !== -1) {
      store.studyClubs[idx] = { ...store.studyClubs[idx], ...payload, updated_at: now };
      saveDemoStore(store);
      return store.studyClubs[idx];
    }
  }
  const created: StudyClub = {
    ...payload,
    id: generateId('sc'),
    is_demo: true,
    created_at: now,
    updated_at: now,
  };
  store.studyClubs.unshift(created);
  saveDemoStore(store);
  return created;
}

export async function deleteStudyClub(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('study_clubs').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = getDemoStore();
  store.studyClubs = store.studyClubs.filter((i) => i.id !== id);
  saveDemoStore(store);
}

export async function fetchWebinars(includeDrafts = false): Promise<Webinar[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('webinars').select('*').order('created_at', { ascending: false });
    if (!includeDrafts) query = query.eq('publish_status', 'published');
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as Webinar[];
  }
  const items = getDemoStore().webinars;
  return includeDrafts ? items : items.filter((w) => w.publish_status === 'published');
}

export async function upsertWebinar(
  payload: Omit<Webinar, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<Webinar> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    if (payload.id) {
      const { data, error } = await supabase
        .from('webinars')
        .update(payload)
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Webinar;
    }
    const { data, error } = await supabase.from('webinars').insert(payload).select().single();
    if (error) throw new Error(error.message);
    return data as Webinar;
  }
  const store = getDemoStore();
  if (payload.id) {
    const idx = store.webinars.findIndex((i) => i.id === payload.id);
    if (idx !== -1) {
      store.webinars[idx] = { ...store.webinars[idx], ...payload, updated_at: now };
      saveDemoStore(store);
      return store.webinars[idx];
    }
  }
  const created: Webinar = {
    ...payload,
    id: generateId('web'),
    is_demo: true,
    created_at: now,
    updated_at: now,
  };
  store.webinars.unshift(created);
  saveDemoStore(store);
  return created;
}

export async function deleteWebinar(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('webinars').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = getDemoStore();
  store.webinars = store.webinars.filter((i) => i.id !== id);
  saveDemoStore(store);
}

export async function fetchManualCalendarEvents(includeDrafts = false): Promise<CalendarEventItem[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('calendar_events').select('*').order('event_date', { ascending: true });
    if (!includeDrafts) query = query.eq('publish_status', 'published');
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as CalendarEventItem[];
  }
  const items = getDemoStore().calendarEvents;
  return includeDrafts ? items : items.filter((c) => c.publish_status === 'published');
}

export async function fetchSyncedCalendarEvents(): Promise<CalendarEventItem[]> {
  const [opps, clubs, webinars, manuals] = await Promise.all([
    fetchOpportunities(false),
    fetchStudyClubs(false),
    fetchWebinars(false),
    fetchManualCalendarEvents(false),
  ]);

  const synced: CalendarEventItem[] = [];

  opps.forEach((o) => {
    if (o.deadline) {
      synced.push({
        id: `sync-opp-${o.id}`,
        title: `Deadline: ${o.title}`,
        category: o.category === 'Seminar dan Webinar' ? 'Seminar & Lainnya' : 'Deadline Kompetisi',
        event_date: o.deadline.slice(0, 10),
        description: `${o.category} oleh ${o.organizer}`,
        location: o.level,
        related_url: `/opportunities/${o.slug}`,
        publish_status: 'published',
        source_type: 'opportunity',
        source_id: o.id,
        is_demo: o.is_demo,
        created_at: o.created_at,
      });
    }
  });

  clubs.forEach((c) => {
    if (c.schedule_date) {
      synced.push({
        id: `sync-sc-${c.id}`,
        title: `Study Club: ${c.title}`,
        category: 'Study Club',
        event_date: c.schedule_date.slice(0, 10),
        description: c.description,
        location: c.location_or_platform,
        related_url: '/study-club',
        publish_status: 'published',
        source_type: 'study_club',
        source_id: c.id,
        is_demo: c.is_demo,
        created_at: c.created_at,
      });
    }
  });

  webinars.forEach((w) => {
    if (w.schedule_date) {
      synced.push({
        id: `sync-web-${w.id}`,
        title: `Webinar: ${w.title}`,
        category: 'Webinar',
        event_date: w.schedule_date.slice(0, 10),
        description: `Tema: ${w.theme} — Pembicara: ${w.speaker_name}`,
        location: 'Online / Platform Webinar',
        related_url: '/webinar',
        publish_status: 'published',
        source_type: 'webinar',
        source_id: w.id,
        is_demo: w.is_demo,
        created_at: w.created_at,
      });
    }
  });

  manuals.forEach((m) => {
    synced.push({ ...m, source_type: 'manual' });
  });

  return synced.sort((a, b) => a.event_date.localeCompare(b.event_date));
}

export async function upsertCalendarEvent(
  payload: Omit<CalendarEventItem, 'id' | 'created_at'> & { id?: string }
): Promise<CalendarEventItem> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    if (payload.id) {
      const { data, error } = await supabase
        .from('calendar_events')
        .update(payload)
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as CalendarEventItem;
    }
    const { data, error } = await supabase.from('calendar_events').insert(payload).select().single();
    if (error) throw new Error(error.message);
    return data as CalendarEventItem;
  }

  const store = getDemoStore();
  if (payload.id) {
    const idx = store.calendarEvents.findIndex((i) => i.id === payload.id);
    if (idx !== -1) {
      store.calendarEvents[idx] = { ...store.calendarEvents[idx], ...payload };
      saveDemoStore(store);
      return store.calendarEvents[idx];
    }
  }
  const created: CalendarEventItem = {
    ...payload,
    id: generateId('cal'),
    is_demo: true,
    created_at: now,
  };
  store.calendarEvents.push(created);
  saveDemoStore(store);
  return created;
}

export async function deleteCalendarEvent(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('calendar_events').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = getDemoStore();
  store.calendarEvents = store.calendarEvents.filter((i) => i.id !== id);
  saveDemoStore(store);
}

export async function submitStudentOpportunity(
  payload: Omit<StudentSubmission, 'id' | 'review_status' | 'admin_notes' | 'reviewed_at' | 'created_at'>
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('student_submissions').insert({
      ...payload,
      review_status: 'pending_review',
    });
    if (error) throw new Error(error.message);
    return;
  }
  const store = getDemoStore();
  store.submissions.unshift({
    ...payload,
    id: generateId('sub'),
    review_status: 'pending_review',
    admin_notes: null,
    reviewed_at: null,
    created_at: new Date().toISOString(),
  });
  saveDemoStore(store);
}

export async function fetchSubmissions(): Promise<StudentSubmission[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('student_submissions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as StudentSubmission[];
  }
  return getDemoStore().submissions;
}

export async function reviewSubmission(params: {
  submission: StudentSubmission;
  action: 'approve_publish' | 'approve_draft' | 'reject';
  adminNotes?: string;
}): Promise<void> {
  const { submission, action, adminNotes } = params;
  const now = new Date().toISOString();

  if (action === 'approve_publish' || action === 'approve_draft') {
    await upsertOpportunity({
      title: submission.title,
      category: submission.category,
      organizer: submission.submitter_name
        ? `Kontribusi: ${submission.submitter_name} (Verifikasi Admin)`
        : 'Sumber Terverifikasi Admin',
      description: submission.description,
      requirements: null,
      level: 'Nasional',
      open_date: null,
      deadline: submission.deadline,
      official_url: submission.official_source_url,
      registration_url: submission.registration_url || submission.official_source_url,
      poster_url: submission.poster_url,
      opportunity_status: 'Pendaftaran Dibuka',
      publish_status: action === 'approve_publish' ? 'published' : 'draft',
      is_featured: false,
    });
  }

  const nextStatus = action === 'reject' ? 'rejected' : 'approved';

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('student_submissions')
      .update({
        review_status: nextStatus,
        admin_notes: adminNotes || null,
        reviewed_at: now,
      })
      .eq('id', submission.id);
    if (error) throw new Error(error.message);
    return;
  }

  const store = getDemoStore();
  const idx = store.submissions.findIndex((s) => s.id === submission.id);
  if (idx !== -1) {
    store.submissions[idx] = {
      ...store.submissions[idx],
      review_status: nextStatus,
      admin_notes: adminNotes || null,
      reviewed_at: now,
    };
    saveDemoStore(store);
  }
}