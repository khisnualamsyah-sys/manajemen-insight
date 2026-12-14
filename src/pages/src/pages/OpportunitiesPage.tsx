import { PlusCircle, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { OpportunityCard } from '../components/features/Cards';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Pagination,
} from '../components/ui/Common';
import {
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_LEVELS,
  OPPORTUNITY_STATUSES,
  usePageMetadata,
} from '../lib/utils';
import { fetchOpportunities } from '../services/dataService';
import { Opportunity } from '../types/database';

const PAGE_SIZE = 6;

export function OpportunitiesPage() {
  usePageMetadata(
    'Opportunities',
    'Pusat informasi kompetisi, beasiswa, magang, pelatihan, sertifikasi, dan pengembangan mahasiswa Manajemen Universitas Sunan Gresik.'
  );

  const { openSubmitModal } = useOutletContext<{ openSubmitModal: () => void }>();

  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [level, setLevel] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'deadline'>('newest');
  const [page, setPage] = useState(1);

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchOpportunities(false);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar peluang.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const result = items.filter((item) => {
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      const matchCategory = category === 'all' || item.category === category;
      const matchStatus = status === 'all' || item.opportunity_status === status;
      const matchLevel = level === 'all' || item.level === level;
      return matchQuery && matchCategory && matchStatus && matchLevel;
    });

    if (sortBy === 'deadline') {
      return [...result].sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    }
    return [...result].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [items, search, category, status, level, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, category, status, level, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="editorial-container py-12">
      <div className="flex flex-col gap-4 border-b border-[#E7EAF0] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
            Direktori Peluang Mahasiswa
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-[#14243A]">Opportunities</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737D8B]">
            Eksplorasi kompetisi, beasiswa, seminar, magang, pelatihan, dan sertifikasi yang
            terkurasi untuk mahasiswa Program Studi Manajemen.
          </p>
        </div>

        <button
          type="button"
          onClick={openSubmitModal}
          className="inline-flex items-center gap-2 self-start rounded-md bg-[#14243A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3452]"
        >
          <PlusCircle className="h-4 w-4" /> Kirim Informasi
        </button>
      </div>

      <div className="mt-8 editorial-card p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#737D8B]" />
            <input
              type="text"
              className="editorial-input pl-10"
              placeholder="Cari judul, penyelenggara, atau kata kunci..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <select
              className="editorial-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter kategori"
            >
              <option value="all">Semua Kategori</option>
              {OPPORTUNITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              className="editorial-input"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter status"
            >
              <option value="all">Semua Status</option>
              {OPPORTUNITY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              className="editorial-input"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter tingkat"
            >
              <option value="all">Semua Tingkat</option>
              {OPPORTUNITY_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EAF0] pt-3 text-xs">
          <span className="text-[#737D8B]">
            Menampilkan <strong className="text-[#14243A]">{filtered.length}</strong> informasi
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[#737D8B]">Urutkan:</span>
            <select
              className="rounded-md border border-[#E7EAF0] bg-white px-2.5 py-1 text-xs font-medium text-[#14243A]"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'deadline')}
            >
              <option value="newest">Terbaru</option>
              <option value="deadline">Deadline Terdekat</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : paginated.length === 0 ? (
          <EmptyState
            title="Informasi Tidak Ditemukan"
            description="Tidak ada peluang yang sesuai dengan filter pencarian Anda. Coba ubah kata kunci atau reset filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                  setStatus('all');
                  setLevel('all');
                }}
                className="rounded-md border border-[#E7EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#14243A]"
              >
                Reset Filter
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginated.map((item) => (
                <OpportunityCard key={item.id} item={item} />
              ))}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}