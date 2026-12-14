import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckSquare,
  Globe,
  Share2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { OpportunityCard } from '../components/features/Cards';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  VisualPlaceholder,
} from '../components/ui/Common';
import {
  buildWhatsAppShareUrl,
  formatDateID,
  getOpportunityStatusTone,
  usePageMetadata,
} from '../lib/utils';
import { fetchOpportunities, fetchOpportunityBySlugOrId } from '../services/dataService';
import { Opportunity } from '../types/database';

export function OpportunityDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Opportunity | null>(null);
  const [related, setRelated] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMetadata(item ? item.title : 'Detail Peluang', item?.description);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      try {
        setLoading(true);
        setError('');
        const [found, all] = await Promise.all([
          fetchOpportunityBySlugOrId(slug),
          fetchOpportunities(false),
        ]);
        setItem(found);
        if (found) {
          setRelated(
            all
              .filter((o) => o.id !== found.id && o.category === found.category)
              .slice(0, 3)
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat detail peluang.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="editorial-container py-12">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="editorial-container py-12">
        <ErrorState message={error} />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="editorial-container py-12">
        <EmptyState
          title="Informasi Tidak Ditemukan"
          description="Konten peluang ini mungkin telah dihapus atau belum dipublikasikan."
          action={
            <Link
              to="/opportunities"
              className="rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
            >
              Kembali ke Opportunities
            </Link>
          }
        />
      </div>
    );
  }

  const shareUrl = buildWhatsAppShareUrl({
    title: item.title,
    organizer: item.organizer,
    deadline: item.deadline,
    url: window.location.href,
  });

  return (
    <div className="editorial-container py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-[#737D8B]">
        <Link to="/" className="hover:text-[#14243A]">Home</Link>
        <span>/</span>
        <Link to="/opportunities" className="hover:text-[#14243A]">Opportunities</Link>
        <span>/</span>
        <span className="text-[#14243A] font-medium truncate max-w-[260px]">{item.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {item.is_demo && <Badge tone="demo">DEMO</Badge>}
              <Badge tone="navy">{item.category}</Badge>
              <Badge tone={getOpportunityStatusTone(item.opportunity_status)}>
                {item.opportunity_status}
              </Badge>
              <Badge tone="neutral">Tingkat {item.level}</Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14243A] leading-tight">
              {item.title}
            </h1>

            <div className="flex items-center gap-2 text-sm text-[#737D8B]">
              <Building2 className="h-4 w-4 text-[#7D263C]" />
              <span>Penyelenggara: <strong className="text-[#202833]">{item.organizer}</strong></span>
            </div>
          </div>

          <VisualPlaceholder src={item.poster_url} alt={item.title} aspect="aspect-[16/10]" />

          <section className="editorial-card p-6 space-y-4">
            <h2 className="text-base font-bold text-[#14243A] border-b border-[#E7EAF0] pb-2.5">
              Deskripsi Informasi
            </h2>
            <p className="text-sm leading-relaxed text-[#202833] whitespace-pre-line">
              {item.description}
            </p>
          </section>

          {item.requirements && (
            <section className="editorial-card p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E7EAF0] pb-2.5">
                <CheckSquare className="h-4 w-4 text-[#7D263C]" />
                <h2 className="text-base font-bold text-[#14243A]">Persyaratan</h2>
              </div>
              <p className="text-sm leading-relaxed text-[#202833] whitespace-pre-line">
                {item.requirements}
              </p>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="editorial-card p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-sm font-bold uppercase tracking-[0.06em] text-[#14243A] border-b border-[#E7EAF0] pb-3">
              Ringkasan & Tautan
            </h2>

            <dl className="space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#737D8B]">Penyelenggara</dt>
                <dd className="font-semibold text-[#202833] text-right">{item.organizer}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#737D8B]">Tingkat Kegiatan</dt>
                <dd className="font-semibold text-[#202833]">{item.level}</dd>
              </div>
              {item.open_date && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#737D8B]">Tanggal Dibuka</dt>
                  <dd className="font-semibold text-[#202833]">{formatDateID(item.open_date)}</dd>
                </div>
              )}
              {item.deadline && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#737D8B] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#7D263C]" /> Deadline
                  </dt>
                  <dd className="font-bold text-[#7D263C]">{formatDateID(item.deadline)}</dd>
                </div>
              )}
            </dl>

            <div className="space-y-2.5 pt-2 border-t border-[#E7EAF0]">
              {item.registration_url ? (
                <a
                  href={item.registration_url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#14243A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3452]"
                >
                  Daftar Sekarang <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <div className="rounded-md bg-[#F7F8FA] border border-[#E7EAF0] px-3 py-2 text-center text-[11px] text-[#737D8B]">
                  Tautan pendaftaran resmi belum diinput admin.
                </div>
              )}

              {item.official_url && (
                <a
                  href={item.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-[#E7EAF0] bg-white px-4 py-2.5 text-xs font-semibold text-[#14243A] hover:border-[#14243A]"
                >
                  <Globe className="h-3.5 w-3.5" /> Sumber Informasi Resmi
                </a>
              )}

              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-[#7D263C]/25 bg-[#F9F1F3] px-4 py-2.5 text-xs font-semibold text-[#7D263C] hover:bg-[#7D263C] hover:text-white transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" /> Bagikan ke WhatsApp
              </a>
            </div>

            <Link
              to="/opportunities"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#737D8B] hover:text-[#14243A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke daftar peluang
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E7EAF0]">
          <h2 className="text-xl font-bold text-[#14243A] mb-6">Informasi Terkait</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((rel) => (
              <OpportunityCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}