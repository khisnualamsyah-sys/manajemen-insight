import { Clock, Search, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArticleCard } from '../components/features/Cards';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  VisualPlaceholder,
} from '../components/ui/Common';
import { formatDateID, KNOWLEDGE_CATEGORIES, usePageMetadata } from '../lib/utils';
import { fetchArticles } from '../services/dataService';
import { KnowledgeArticle } from '../types/database';

export function KnowledgePage() {
  usePageMetadata(
    'Knowledge Corner',
    'Ruang literasi manajemen, kajian isu bisnis, tips akademik, dan pengembangan karier mahasiswa Manajemen Universitas Sunan Gresik.'
  );

  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchArticles(false);
      setArticles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat artikel.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const featured = articles.find((a) => a.is_featured) ?? articles[0] ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      const matchQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.author_name.toLowerCase().includes(q);
      const matchCat = category === 'all' || a.category === category;
      return matchQ && matchCat;
    });
  }, [articles, search, category]);

  return (
    <div className="editorial-container py-12">
      <div className="border-b border-[#E7EAF0] pb-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
          Publikasi Edukatif · Departemen Keilmuan
        </span>
        <h1 className="mt-1.5 text-3xl font-extrabold text-[#14243A]">Knowledge Corner</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#737D8B]">
          Kumpulan artikel literasi manajemen, analisis isu terkini, tips akademik, serta wawasan
          pengembangan karier untuk mahasiswa Manajemen.
        </p>
      </div>

      {loading ? (
        <div className="mt-8">
          <LoadingState />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {featured && category === 'all' && !search && (
            <article className="editorial-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-5 bg-[#F7F8FA] border-b lg:border-b-0 lg:border-r border-[#E7EAF0]">
                <VisualPlaceholder
                  src={featured.cover_image_url}
                  alt={featured.title}
                  aspect="aspect-[16/10]"
                  label="Artikel Pilihan"
                />
              </div>
              <div className="lg:col-span-6 p-7 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2">
                  {featured.is_demo && <Badge tone="demo">DEMO</Badge>}
                  <Badge tone="maroon">Featured Article</Badge>
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#737D8B]">
                    {featured.category}
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-bold text-[#14243A] leading-snug">
                  <Link to={`/knowledge/${featured.slug}`} className="hover:text-[#7D263C]">
                    {featured.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#737D8B]">{featured.excerpt}</p>
                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#737D8B]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#202833]">
                    <User className="h-3.5 w-3.5" /> {featured.author_name}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {featured.read_time_minutes} menit baca
                  </span>
                  {featured.published_at && <span>{formatDateID(featured.published_at)}</span>}
                </div>
                <div className="mt-6">
                  <Link
                    to={`/knowledge/${featured.slug}`}
                    className="inline-flex items-center rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3452]"
                  >
                    Baca Artikel Lengkap →
                  </Link>
                </div>
              </div>
            </article>
          )}

          <div className="editorial-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-7">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#737D8B]" />
              <input
                type="text"
                className="editorial-input pl-10"
                placeholder="Cari topik, judul artikel, atau penulis..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="md:col-span-5">
              <select
                className="editorial-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter kategori artikel"
              >
                <option value="all">Semua Kategori Keilmuan</option>
                {KNOWLEDGE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="Artikel Tidak Ditemukan"
              description="Belum ada artikel yang sesuai dengan pencarian atau kategori yang dipilih."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}