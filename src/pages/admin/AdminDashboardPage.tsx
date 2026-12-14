import {
  BookOpen,
  Calendar,
  Check,
  Compass,
  Edit3,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mic,
  Plus,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ComponentType, FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, ConfirmDialog, LoadingState, LogoPlaceholder } from '../../components/ui/Common';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { formatDateID, usePageMetadata } from '../../lib/utils';
import {
  deleteArticle,
  deleteCalendarEvent,
  deleteOpportunity,
  deleteStudyClub,
  deleteWebinar,
  fetchArticles,
  fetchManualCalendarEvents,
  fetchOpportunities,
  fetchStudyClubs,
  fetchSubmissions,
  fetchWebinars,
  reviewSubmission,
  updateSiteSettings,
  upsertArticle,
  upsertCalendarEvent,
  upsertOpportunity,
  upsertStudyClub,
  upsertWebinar,
} from '../../services/dataService';
import {
  CalendarEventItem,
  KnowledgeArticle,
  Opportunity,
  SiteSettings,
  StudentSubmission,
  StudyClub,
  Webinar,
} from '../../types/database';
import {
  ArticleFormModal,
  CalendarEventFormModal,
  OpportunityFormModal,
  StudyClubFormModal,
  WebinarFormModal,
} from './AdminForms';

type AdminTab =
  | 'overview'
  | 'opportunities'
  | 'knowledge'
  | 'study_clubs'
  | 'webinars'
  | 'calendar'
  | 'submissions'
  | 'settings';

export function AdminDashboardPage() {
  usePageMetadata('Admin Dashboard', 'Dashboard manajemen konten Departemen Keilmuan MANAJEMEN INSIGHT.');
  const { adminUser, signOut, isDemoAuth } = useAuth();
  const { settings, refreshSettings } = useSite();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [studyClubs, setStudyClubs] = useState<StudyClub[]>([]);
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>([]);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);

  const [oppModal, setOppModal] = useState<{ open: boolean; item: Opportunity | null }>({ open: false, item: null });
  const [artModal, setArtModal] = useState<{ open: boolean; item: KnowledgeArticle | null }>({ open: false, item: null });
  const [scModal, setScModal] = useState<{ open: boolean; item: StudyClub | null }>({ open: false, item: null });
  const [webModal, setWebModal] = useState<{ open: boolean; item: Webinar | null }>({ open: false, item: null });
  const [calModal, setCalModal] = useState<{ open: boolean; item: CalendarEventItem | null }>({ open: false, item: null });

  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; label: string; onConfirm: () => Promise<void> } | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  async function loadAll() {
    setLoading(true);
    setActionError('');
    try {
      const [opps, arts, clubs, webs, cals, subs] = await Promise.all([
        fetchOpportunities(true),
        fetchArticles(true),
        fetchStudyClubs(true),
        fetchWebinars(true),
        fetchManualCalendarEvents(true),
        fetchSubmissions(),
      ]);
      setOpportunities(opps);
      setArticles(arts);
      setStudyClubs(clubs);
      setWebinars(webs);
      setCalendarEvents(cals);
      setSubmissions(subs);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memuat data dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const pendingSubmissions = submissions.filter((s) => s.review_status === 'pending_review');

  const MENU: { id: AdminTab; label: string; icon: ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview & Statistik', icon: LayoutDashboard },
    { id: 'opportunities', label: 'Opportunities', icon: Compass },
    { id: 'knowledge', label: 'Knowledge Corner', icon: BookOpen },
    { id: 'study_clubs', label: 'Study Club', icon: Users },
    { id: 'webinars', label: 'Webinar', icon: Mic },
    { id: 'calendar', label: 'Calendar Agenda', icon: Calendar },
    { id: 'submissions', label: 'Kiriman Mahasiswa', icon: Inbox, badge: pendingSubmissions.length },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setActionError('');
    try {
      await updateSiteSettings(settingsDraft);
      await refreshSettings();
      setSettingsSavedMsg('Pengaturan website berhasil diperbarui.');
      setTimeout(() => setSettingsSavedMsg(''), 3000);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 shrink-0 bg-[#14243A] text-white flex flex-col">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-white text-[#14243A] font-bold text-xs flex items-center justify-center">
              MI
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">ADMIN PORTAL</div>
              <div className="text-[10px] text-white/65">Departemen Keilmuan</div>
            </div>
          </div>
          {isDemoAuth && (
            <div className="mt-3 rounded bg-amber-500/20 border border-amber-400/30 px-2.5 py-1 text-[10px] text-amber-200">
              Mode Demo Lokal
            </div>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex lg:block gap-1">
          {MENU.map((m) => {
            const Icon = m.icon;
            const active = tab === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setTab(m.id)}
                className={`w-full flex items-center justify-between rounded-md px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-white text-[#14243A] font-semibold' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {m.label}
                </span>
                {typeof m.badge === 'number' && m.badge > 0 && (
                  <span className="rounded-full bg-[#7D263C] px-2 py-0.5 text-[10px] font-bold text-white">
                    {m.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3 text-xs">
          <div>
            <div className="font-semibold text-white truncate">{adminUser?.full_name}</div>
            <div className="text-[11px] text-white/60 truncate">{adminUser?.email}</div>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1 rounded border border-white/20 px-2.5 py-1.5 text-[11px] hover:bg-white/10"
            >
              <ExternalLink className="h-3 w-3" /> Website
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded bg-[#7D263C] px-2.5 py-1.5 text-[11px] font-semibold hover:bg-[#96314A]"
            >
              <LogOut className="h-3 w-3" /> Keluar
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 max-w-6xl">
        {actionError && (
          <div className="mb-4 rounded-md border border-[#7D263C]/30 bg-[#F9F1F3] px-4 py-3 text-xs font-medium text-[#7D263C]">
            {actionError}
          </div>
        )}

        {loading ? (
          <LoadingState message="Memuat data dashboard..." />
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-[#14243A]">Ringkasan Konten Platform</h1>
                    <p className="text-xs text-[#737D8B] mt-1">
                      Statistik di bawah dihitung langsung dari data tersimpan saat ini.
                    </p>
                  </div>
                  <LogoPlaceholder compact />
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="editorial-card p-5">
                    <div className="text-xs text-[#737D8B]">Opportunities</div>
                    <div className="mt-1 text-2xl font-extrabold text-[#14243A]">{opportunities.length}</div>
                    <div className="mt-1 text-[11px] text-[#737D8B]">
                      {opportunities.filter((o) => o.publish_status === 'published').length} Published
                    </div>
                  </div>
                  <div className="editorial-card p-5">
                    <div className="text-xs text-[#737D8B]">Artikel Knowledge</div>
                    <div className="mt-1 text-2xl font-extrabold text-[#14243A]">{articles.length}</div>
                    <div className="mt-1 text-[11px] text-[#737D8B]">
                      {articles.filter((a) => a.publish_status === 'published').length} Published
                    </div>
                  </div>
                  <div className="editorial-card p-5">
                    <div className="text-xs text-[#737D8B]">Study Club & Webinar</div>
                    <div className="mt-1 text-2xl font-extrabold text-[#14243A]">
                      {studyClubs.length + webinars.length}
                    </div>
                    <div className="mt-1 text-[11px] text-[#737D8B]">
                      {studyClubs.length} Study Club · {webinars.length} Webinar
                    </div>
                  </div>
                  <div className="editorial-card p-5 border-[#7D263C]/25">
                    <div className="text-xs text-[#7D263C] font-semibold">Pending Review</div>
                    <div className="mt-1 text-2xl font-extrabold text-[#7D263C]">
                      {pendingSubmissions.length}
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('submissions')}
                      className="mt-1 text-[11px] font-semibold text-[#14243A] hover:underline"
                    >
                      Tinjau Kiriman →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'opportunities' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-[#14243A]">Opportunity Management</h1>
                  <button
                    type="button"
                    onClick={() => setOppModal({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" /> Tambah Peluang
                  </button>
                </div>

                <div className="editorial-card overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E7EAF0] bg-[#F7F8FA] text-[#737D8B]">
                      <tr>
                        <th className="p-3.5 font-semibold">Judul</th>
                        <th className="p-3.5 font-semibold">Kategori</th>
                        <th className="p-3.5 font-semibold">Deadline</th>
                        <th className="p-3.5 font-semibold">Publikasi</th>
                        <th className="p-3.5 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EAF0]">
                      {opportunities.map((o) => (
                        <tr key={o.id}>
                          <td className="p-3.5 font-semibold text-[#14243A]">
                            {o.title}
                            <div className="text-[11px] font-normal text-[#737D8B]">{o.organizer}</div>
                          </td>
                          <td className="p-3.5">{o.category}</td>
                          <td className="p-3.5">{o.deadline ? formatDateID(o.deadline) : '-'}</td>
                          <td className="p-3.5">
                            <Badge tone={o.publish_status === 'published' ? 'success' : 'neutral'}>
                              {o.publish_status}
                            </Badge>
                          </td>
                          <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setOppModal({ open: true, item: o })}
                              className="inline-flex items-center gap-1 rounded border border-[#E7EAF0] px-2.5 py-1 text-[11px] font-semibold"
                            >
                              <Edit3 className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteConfirm({
                                  open: true,
                                  label: o.title,
                                  onConfirm: async () => {
                                    await deleteOpportunity(o.id);
                                    await loadAll();
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded border border-[#7D263C]/25 px-2.5 py-1 text-[11px] font-semibold text-[#7D263C]"
                            >
                              <Trash2 className="h-3 w-3" /> Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'knowledge' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-[#14243A]">Knowledge Management</h1>
                  <button
                    type="button"
                    onClick={() => setArtModal({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" /> Tulis Artikel
                  </button>
                </div>

                <div className="space-y-3">
                  {articles.map((a) => (
                    <div key={a.id} className="editorial-card p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge tone="maroon">{a.category}</Badge>
                          <Badge tone={a.publish_status === 'published' ? 'success' : 'neutral'}>
                            {a.publish_status}
                          </Badge>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold text-[#14243A]">{a.title}</h3>
                        <p className="text-xs text-[#737D8B]">Penulis: {a.author_name}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setArtModal({ open: true, item: a })}
                          className="rounded border border-[#E7EAF0] px-3 py-1.5 text-xs font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteConfirm({
                              open: true,
                              label: a.title,
                              onConfirm: async () => {
                                await deleteArticle(a.id);
                                await loadAll();
                              },
                            })
                          }
                          className="rounded border border-[#7D263C]/25 px-3 py-1.5 text-xs font-semibold text-[#7D263C]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'study_clubs' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-[#14243A]">Study Club Management</h1>
                  <button
                    type="button"
                    onClick={() => setScModal({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" /> Tambah Study Club
                  </button>
                </div>
                <div className="space-y-3">
                  {studyClubs.map((sc) => (
                    <div key={sc.id} className="editorial-card p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge tone="navy">{sc.topic_category}</Badge>
                          <Badge tone={sc.publish_status === 'published' ? 'success' : 'neutral'}>{sc.publish_status}</Badge>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold text-[#14243A]">{sc.title}</h3>
                        <p className="text-xs text-[#737D8B]">
                          {sc.schedule_date ? formatDateID(sc.schedule_date, true) : 'Jadwal belum ditetapkan'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setScModal({ open: true, item: sc })} className="rounded border border-[#E7EAF0] px-3 py-1.5 text-xs font-semibold">Edit</button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteConfirm({
                              open: true,
                              label: sc.title,
                              onConfirm: async () => {
                                await deleteStudyClub(sc.id);
                                await loadAll();
                              },
                            })
                          }
                          className="rounded border border-[#7D263C]/25 px-3 py-1.5 text-xs font-semibold text-[#7D263C]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'webinars' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-[#14243A]">Webinar Management</h1>
                  <button
                    type="button"
                    onClick={() => setWebModal({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" /> Tambah Webinar
                  </button>
                </div>
                <div className="space-y-3">
                  {webinars.map((w) => (
                    <div key={w.id} className="editorial-card p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge tone="maroon">{w.status}</Badge>
                          <Badge tone={w.publish_status === 'published' ? 'success' : 'neutral'}>{w.publish_status}</Badge>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold text-[#14243A]">{w.title}</h3>
                        <p className="text-xs text-[#737D8B]">Pembicara: {w.speaker_name}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setWebModal({ open: true, item: w })} className="rounded border border-[#E7EAF0] px-3 py-1.5 text-xs font-semibold">Edit</button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteConfirm({
                              open: true,
                              label: w.title,
                              onConfirm: async () => {
                                await deleteWebinar(w.id);
                                await loadAll();
                              },
                            })
                          }
                          className="rounded border border-[#7D263C]/25 px-3 py-1.5 text-xs font-semibold text-[#7D263C]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'calendar' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-xl font-bold text-[#14243A]">Calendar Management</h1>
                    <p className="text-xs text-[#737D8B]">
                      Deadline Opportunity, Study Club, & Webinar tersinkronisasi otomatis. Gunakan menu ini untuk agenda tambahan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCalModal({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" /> Tambah Agenda
                  </button>
                </div>
                <div className="space-y-3">
                  {calendarEvents.length === 0 ? (
                    <div className="editorial-card p-8 text-center text-xs text-[#737D8B]">
                      Belum ada agenda kalender manual.
                    </div>
                  ) : (
                    calendarEvents.map((ev) => (
                      <div key={ev.id} className="editorial-card p-4 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <Badge tone="navy">{ev.category}</Badge>
                          <h3 className="mt-1 text-sm font-bold text-[#14243A]">{ev.title}</h3>
                          <p className="text-xs text-[#737D8B]">{formatDateID(ev.event_date)}</p>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setCalModal({ open: true, item: ev })} className="rounded border border-[#E7EAF0] px-3 py-1.5 text-xs font-semibold">Edit</button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteConfirm({
                                open: true,
                                label: ev.title,
                                onConfirm: async () => {
                                  await deleteCalendarEvent(ev.id);
                                  await loadAll();
                                },
                              })
                            }
                            className="rounded border border-[#7D263C]/25 px-3 py-1.5 text-xs font-semibold text-[#7D263C]"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'submissions' && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-xl font-bold text-[#14243A]">Submission Management</h1>
                  <p className="text-xs text-[#737D8B]">
                    Verifikasi kiriman informasi dari mahasiswa sebelum dipublikasikan ke halaman Opportunities.
                  </p>
                </div>

                {submissions.length === 0 ? (
                  <div className="editorial-card p-8 text-center text-xs text-[#737D8B]">
                    Belum ada kiriman informasi dari mahasiswa.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {submissions.map((sub) => (
                      <div key={sub.id} className="editorial-card p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge tone="navy">{sub.category}</Badge>
                            <Badge
                              tone={
                                sub.review_status === 'approved'
                                  ? 'success'
                                  : sub.review_status === 'rejected'
                                  ? 'maroon'
                                  : 'demo'
                              }
                            >
                              {sub.review_status}
                            </Badge>
                          </div>
                          <span className="text-[11px] text-[#737D8B]">
                            Pengirim: {sub.submitter_name || 'Anonim'} · {formatDateID(sub.created_at)}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#14243A]">{sub.title}</h3>
                        <p className="text-xs text-[#202833] leading-relaxed">{sub.description}</p>

                        <div className="flex flex-wrap gap-4 text-xs">
                          <a href={sub.official_source_url} target="_blank" rel="noreferrer" className="text-[#14243A] font-semibold underline">
                            Sumber Resmi
                          </a>
                          {sub.registration_url && (
                            <a href={sub.registration_url} target="_blank" rel="noreferrer" className="text-[#7D263C] font-semibold underline">
                              Link Pendaftaran
                            </a>
                          )}
                          {sub.deadline && <span className="text-[#737D8B]">Deadline: {formatDateID(sub.deadline)}</span>}
                        </div>

                        {sub.review_status === 'pending_review' && (
                          <div className="pt-3 border-t border-[#E7EAF0] flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await reviewSubmission({ submission: sub, action: 'approve_publish' });
                                await loadAll();
                              }}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" /> Setujui & Publish
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await reviewSubmission({ submission: sub, action: 'approve_draft' });
                                await loadAll();
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#14243A] px-3.5 py-1.5 text-xs font-semibold text-[#14243A]"
                            >
                              Simpan sebagai Draft
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await reviewSubmission({ submission: sub, action: 'reject' });
                                await loadAll();
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#7D263C]/30 px-3.5 py-1.5 text-xs font-semibold text-[#7D263C]"
                            >
                              <X className="h-3.5 w-3.5" /> Tolak
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="editorial-card p-6 max-w-2xl space-y-4">
                <h1 className="text-xl font-bold text-[#14243A] border-b border-[#E7EAF0] pb-3">
                  Website Settings
                </h1>
                {settingsSavedMsg && (
                  <div className="rounded bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                    {settingsSavedMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Periode Kepengurusan</label>
                    <input
                      type="text"
                      className="editorial-input"
                      value={settingsDraft.period}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, period: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Email Kontak Resmi</label>
                    <input
                      type="email"
                      className="editorial-input"
                      value={settingsDraft.contact_email}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, contact_email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Handle Instagram</label>
                    <input
                      type="text"
                      className="editorial-input"
                      value={settingsDraft.instagram_handle}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, instagram_handle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">URL Instagram Resmi</label>
                    <input
                      type="url"
                      className="editorial-input"
                      placeholder="https://instagram.com/..."
                      value={settingsDraft.instagram_url}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, instagram_url: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">Label WhatsApp</label>
                    <input
                      type="text"
                      className="editorial-input"
                      value={settingsDraft.whatsapp_number}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp_number: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14243A] mb-1">URL WhatsApp Resmi</label>
                    <input
                      type="url"
                      className="editorial-input"
                      placeholder="https://wa.me/62..."
                      value={settingsDraft.whatsapp_url}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp_url: e.target.value })}
                    />
                  </div>
                </div>

                <div className="rounded-md border border-[#E7EAF0] bg-[#F7F8FA] p-4 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#14243A]">
                    <input
                      type="checkbox"
                      checked={settingsDraft.manajemen_riset_enabled}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, manajemen_riset_enabled: e.target.checked })
                      }
                    />
                    Aktifkan Status Program Manajemen Riset (Hanya jika sudah disetujui pengurus)
                  </label>
                  <textarea
                    rows={2}
                    className="editorial-input"
                    value={settingsDraft.manajemen_riset_note}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, manajemen_riset_note: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-md bg-[#14243A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3452]"
                >
                  Simpan Pengaturan
                </button>
              </form>
            )}
          </>
        )}
      </main>

      {oppModal.open && (
        <OpportunityFormModal
          open={oppModal.open}
          initial={oppModal.item}
          onClose={() => setOppModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertOpportunity(payload);
            await loadAll();
          }}
        />
      )}

      {artModal.open && (
        <ArticleFormModal
          open={artModal.open}
          initial={artModal.item}
          onClose={() => setArtModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertArticle(payload);
            await loadAll();
          }}
        />
      )}

      {scModal.open && (
        <StudyClubFormModal
          open={scModal.open}
          initial={scModal.item}
          onClose={() => setScModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertStudyClub(payload);
            await loadAll();
          }}
        />
      )}

      {webModal.open && (
        <WebinarFormModal
          open={webModal.open}
          initial={webModal.item}
          onClose={() => setWebModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertWebinar(payload);
            await loadAll();
          }}
        />
      )}

      {calModal.open && (
        <CalendarEventFormModal
          open={calModal.open}
          initial={calModal.item}
          onClose={() => setCalModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertCalendarEvent(payload);
            await loadAll();
          }}
        />
      )}

      {deleteConfirm && (
        <ConfirmDialog
          open={deleteConfirm.open}
          title="Konfirmasi Hapus Data"
          message={`Apakah Anda yakin ingin menghapus "${deleteConfirm.label}"? Tindakan ini tidak dapat dibatalkan.`}
          onCancel={() => setDeleteConfirm(null)}
          onConfirm={async () => {
            await deleteConfirm.onConfirm();
            setDeleteConfirm(null);
          }}
        />
      )}
    </div>
  );
}