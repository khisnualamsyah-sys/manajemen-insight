import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Compass,
  Layers,
  Mic,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArticleCard, OpportunityCard } from '../components/features/Cards';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  VisualPlaceholder,
} from '../components/ui/Common';
import { formatDateID, getActivityStatusLabel, getDaysRemaining, usePageMetadata } from '../lib/utils';
import {
  fetchArticles,
  fetchOpportunities,
  fetchStudyClubs,
  fetchWebinars,
} from '../services/dataService';
import { KnowledgeArticle, Opportunity, StudyClub, Webinar } from '../types/database';

export function HomePage() {
  usePageMetadata(
    'Beranda',
    'MANAJEMEN INSIGHT — Pusat informasi kompetisi, peluang pengembangan diri, Knowledge Corner, Study Club, dan Webinar mahasiswa Manajemen Universitas Sunan Gresik.'
  );

  const { openSubmitModal } = useOutletContext<{ openSubmitModal: () => void }>();

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [studyClubs, setStudyClubs] = useState<StudyClub[]>([]);
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    try {
      setLoading(true);
      setError('');
      const [opps, arts, clubs, webs] = await Promise.all([
        fetchOpportunities(false),
        fetchArticles(false),
        fetchStudyClubs(false),
        fetchWebinars(false),
      ]);
      setOpportunities(opps);
      setArticles(arts);
      setStudyClubs(clubs);
      setWebinars(webs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat konten beranda.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const featuredOpportunities = opportunities.filter((o) => o.is_featured).slice(0, 3);
  const latestOpportunities = opportunities.slice(0, 4);
  const upcomingDeadlines = opportunities
    .filter((o) => o.deadline && (getDaysRemaining(o.deadline) ?? -1) >= 0)
    .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))
    .slice(0, 4);

  const nextStudyClub = studyClubs[0] ?? null;
  const nextWebinar = webinars[0] ?? null;

  return (
    <div>
      <section className="border-b border-[#E7EAF0] bg-white">
        <div className="editorial-container py-14 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E7EAF0] bg-[#F7F8FA] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7D263C]">
                <span>Departemen Keilmuan · HMP Manajemen USG 2026/2027</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#14243A]">
                Peluang Besar Dimulai dari Informasi yang Tepat.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#737D8B] max-w-xl">
                Temukan kompetisi, wawasan keilmuan, dan berbagai peluang pengembangan diri untuk
                meningkatkan potensi mahasiswa Manajemen.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/opportunities"
                  className="inline-flex items-center gap-2 rounded-md bg-[#14243A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E3452] transition-colors"
                >
                  Jelajahi Peluang <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-md border border-[#E7EAF0] bg-white px-5 py-3 text-sm font-semibold text-[#14243A] hover:border-[#14243A] transition-colors"
                >
                  Pelajari Lebih Lanjut
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg border border-[#E7EAF0] bg-[#F7F8FA] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#14243A]">
                    Ikhtisar Program Keilmuan
                  </span>
                  <span className="text-[11px] font-medium text-[#7D263C]">Periode 2026/2027</span>
                </div>

                <Link
                  to="/opportunities"
                  className="flex items-start justify-between gap-3 rounded-md bg-white border border-[#E7EAF0] p-4 hover:border-[#14243A]/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Compass className="h-4 w-4 text-[#7D263C] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#14243A]">
                        Knowledge & Opportunity Center
                      </div>
                      <p className="text-xs text-[#737D8B] mt-0.5">
                        Kurasi lomba, beasiswa, magang, & literasi bulanan.
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#737D8B] shrink-0" />
                </Link>

                <Link
                  to="/study-club"
                  className="flex items-start justify-between gap-3 rounded-md bg-white border border-[#E7EAF0] p-4 hover:border-[#14243A]/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Users className="h-4 w-4 text-[#14243A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#14243A]">Study Club Manajemen</div>
                      <p className="text-xs text-[#737D8B] mt-0.5">
                        Forum diskusi isu bisnis, ekonomi, & manajemen (3 bulan sekali).
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#737D8B] shrink-0" />
                </Link>

                <Link
                  to="/webinar"
                  className="flex items-start justify-between gap-3 rounded-md bg-white border border-[#E7EAF0] p-4 hover:border-[#14243A]/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Mic className="h-4 w-4 text-[#14243A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#14243A]">Webinar Keilmuan</div>
                      <p className="text-xs text-[#737D8B] mt-0.5">
                        Seminar akademik & praktisi (satu semester sekali).
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#737D8B] shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="editorial-container py-12">
          <LoadingState />
        </div>
      ) : error ? (
        <div className="editorial-container py-12">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : (
        <div className="editorial-container space-y-16 py-14">
          <section>
            <div className="flex items-end justify-between border-b border-[#E7EAF0] pb-4 mb-7">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
                  Prioritas Departemen
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[#14243A]">Featured Opportunities</h2>
              </div>
              <Link
                to="/opportunities"
                className="text-xs font-semibold text-[#14243A] hover:text-[#7D263C] inline-flex items-center gap-1"
              >
                Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {featuredOpportunities.length === 0 ? (
              <EmptyState
                title="Belum Ada Peluang Prioritas"
                description="Pengurus dapat menandai informasi prioritas melalui Dashboard Admin."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <article className="editorial-card lg:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                      <div className="sm:col-span-5">
                        <VisualPlaceholder
                          src={featuredOpportunities[0].poster_url}
                          alt={featuredOpportunities[0].title}
                          aspect="aspect-[4/5]"
                        />
                      </div>
                      <div className="sm:col-span-7 space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {featuredOpportunities[0].is_demo && <Badge tone="demo">DEMO</Badge>}
                          <Badge tone="maroon">Featured</Badge>
                          <Badge tone="navy">{featuredOpportunities[0].category}</Badge>
                        </div>
                        <h3 className="text-xl font-bold text-[#14243A] leading-snug">
                          <Link
                            to={`/opportunities/${featuredOpportunities[0].slug}`}
                            className="hover:text-[#7D263C]"
                          >
                            {featuredOpportunities[0].title}
                          </Link>
                        </h3>
                        <p className="text-xs font-medium text-[#737D8B]">
                          {featuredOpportunities[0].organizer} · Tingkat {featuredOpportunities[0].level}
                        </p>
                        <p className="text-sm leading-relaxed text-[#202833]/85 line-clamp-4">
                          {featuredOpportunities[0].description}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E7EAF0] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#737D8B]">
                      {featuredOpportunities[0].deadline
                        ? `Deadline: ${formatDateID(featuredOpportunities[0].deadline)}`
                        : `Status: ${featuredOpportunities[0].opportunity_status}`}
                    </span>
                    <Link
                      to={`/opportunities/${featuredOpportunities[0].slug}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3452]"
                    >
                      Baca Detail <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>

                <div className="lg:col-span-5 flex flex-col gap-5">
                  {featuredOpportunities.slice(1, 3).map((opp) => (
                    <article
                      key={opp.id}
                      className="editorial-card flex-1 p-5 flex flex-col justify-between hover:border-[#14243A]/40"
                    >
                      <div>
                        <div className="flex flex-wrap gap-1.5">
                          {opp.is_demo && <Badge tone="demo">DEMO</Badge>}
                          <Badge tone="navy">{opp.category}</Badge>
                          <Badge tone="neutral">{opp.opportunity_status}</Badge>
                        </div>
                        <h3 className="mt-2.5 text-base font-bold text-[#14243A]">
                          <Link to={`/opportunities/${opp.slug}`} className="hover:text-[#7D263C]">
                            {opp.title}
                          </Link>
                        </h3>
                        <p className="mt-1 text-xs text-[#737D8B]">{opp.organizer}</p>
                        <p className="mt-2 text-xs leading-relaxed text-[#202833]/85 line-clamp-2">
                          {opp.description}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#E7EAF0] flex items-center justify-between text-xs">
                        <span className="text-[#737D8B]">Tingkat {opp.level}</span>
                        <Link
                          to={`/opportunities/${opp.slug}`}
                          className="font-semibold text-[#14243A] hover:text-[#7D263C]"
                        >
                          Selengkapnya →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex items-end justify-between border-b border-[#E7EAF0] pb-3.5 mb-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#737D8B]">
                    Publikasi Terbaru
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#14243A]">Latest Opportunities</h2>
                </div>
                <Link
                  to="/opportunities"
                  className="text-xs font-semibold text-[#14243A] hover:text-[#7D263C]"
                >
                  Eksplorasi Direktori →
                </Link>
              </div>

              {latestOpportunities.length === 0 ? (
                <EmptyState
                  title="Belum Ada Peluang Dipublikasikan"
                  description="Informasi terbaru yang diterbitkan admin akan muncul di bagian ini."
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {latestOpportunities.map((item) => (
                    <OpportunityCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="editorial-card p-6">
                <div className="flex items-center justify-between border-b border-[#E7EAF0] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#7D263C]" />
                    <h2 className="text-base font-bold text-[#14243A]">Upcoming Deadlines</h2>
                  </div>
                  <Link to="/calendar" className="text-xs font-semibold text-[#7D263C] hover:underline">
                    Kalender
                  </Link>
                </div>

                {upcomingDeadlines.length === 0 ? (
                  <p className="text-xs leading-relaxed text-[#737D8B] py-4">
                    Belum ada tenggat pendaftaran terdekat yang tercatat. Deadline hanya ditampilkan
                    apabila tanggal resmi telah diinput admin.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E7EAF0]">
                    {upcomingDeadlines.map((item) => {
                      const days = getDaysRemaining(item.deadline);
                      return (
                        <Link
                          key={item.id}
                          to={`/opportunities/${item.slug}`}
                          className="block py-3.5 group"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-[#737D8B]">{item.category}</span>
                            {days !== null && (
                              <span
                                className={`font-bold ${
                                  days <= 7 ? 'text-[#7D263C]' : 'text-[#14243A]'
                                }`}
                              >
                                {days === 0 ? 'Hari ini' : `${days} hari lagi`}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-[#14243A] group-hover:text-[#7D263C] line-clamp-2">
                            {item.title}
                          </div>
                          <div className="mt-1 text-[11px] text-[#737D8B]">
                            Batas: {formatDateID(item.deadline)}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>
          </section>

          <section>
            <div className="flex items-end justify-between border-b border-[#E7EAF0] pb-4 mb-7">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
                  Literasi & Wawasan
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[#14243A]">Knowledge Corner</h2>
              </div>
              <Link
                to="/knowledge"
                className="text-xs font-semibold text-[#14243A] hover:text-[#7D263C] inline-flex items-center gap-1"
              >
                Semua Artikel <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {articles.length === 0 ? (
              <EmptyState
                title="Belum Ada Artikel Terbit"
                description="Artikel edukatif Departemen Keilmuan akan muncul di sini."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {articles.slice(0, 3).map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="editorial-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
                    <BookOpen className="h-3.5 w-3.5" /> Program 3 Bulanan
                  </span>
                  {nextStudyClub && (
                    <Badge tone="navy">{getActivityStatusLabel(nextStudyClub.status)}</Badge>
                  )}
                </div>
                <h2 className="mt-2 text-xl font-bold text-[#14243A]">Study Club Preview</h2>

                {nextStudyClub ? (
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center gap-2">
                      {nextStudyClub.is_demo && <Badge tone="demo">DEMO</Badge>}
                      <Badge tone="maroon">{nextStudyClub.topic_category}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-[#14243A]">{nextStudyClub.title}</h3>
                    <p className="text-xs leading-relaxed text-[#737D8B]">
                      {nextStudyClub.description}
                    </p>
                    {nextStudyClub.schedule_date && (
                      <p className="text-xs font-medium text-[#14243A]">
                        Jadwal: {formatDateID(nextStudyClub.schedule_date, true)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#737D8B]">
                    Jadwal Study Club berikutnya akan diumumkan oleh pengurus.
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E7EAF0]">
                <Link
                  to="/study-club"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14243A] hover:text-[#7D263C]"
                >
                  Lihat Agenda Study Club <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="editorial-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#14243A]">
                    <Layers className="h-3.5 w-3.5" /> Program Per Semester
                  </span>
                  {nextWebinar && (
                    <Badge tone="maroon">{getActivityStatusLabel(nextWebinar.status)}</Badge>
                  )}
                </div>
                <h2 className="mt-2 text-xl font-bold text-[#14243A]">Webinar Preview</h2>

                {nextWebinar ? (
                  <div className="mt-4 space-y-2.5">
                    {nextWebinar.is_demo && <Badge tone="demo">DEMO</Badge>}
                    <h3 className="text-base font-bold text-[#14243A]">{nextWebinar.title}</h3>
                    <p className="text-xs font-medium text-[#7D263C]">Tema: {nextWebinar.theme}</p>
                    <p className="text-xs text-[#737D8B]">
                      Pembicara: <strong className="text-[#202833]">{nextWebinar.speaker_name}</strong>
                    </p>
                    {nextWebinar.schedule_date && (
                      <p className="text-xs font-medium text-[#14243A]">
                        Waktu: {formatDateID(nextWebinar.schedule_date, true)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#737D8B]">
                    Informasi webinar semester ini akan dipublikasikan setelah jadwal resmi ditetapkan.
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E7EAF0]">
                <Link
                  to="/webinar"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14243A] hover:text-[#7D263C]"
                >
                  Lihat Informasi Webinar <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-lg bg-[#14243A] p-8 sm:p-10 text-white">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-white/75">
                  Kolaborasi Keilmuan Mahasiswa
                </span>
                <h2 className="text-2xl font-bold text-white">
                  Temukan Peluang atau Bagikan Informasi Bermanfaat untuk Sesama Mahasiswa Manajemen.
                </h2>
                <p className="text-sm text-white/80 max-w-2xl">
                  Ikuti pembaruan berkala dari Departemen Keilmuan atau kontribusikan informasi
                  lomba, beasiswa, dan seminar resmi agar lebih banyak mahasiswa berpartisipasi.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <button
                  type="button"
                  onClick={openSubmitModal}
                  className="rounded-md bg-white px-4 py-2.5 text-xs font-semibold text-[#14243A] hover:bg-[#F7F8FA]"
                >
                  Kirim Informasi
                </button>
                <Link
                  to="/opportunities"
                  className="rounded-md border border-white/25 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Jelajahi Direktori
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}