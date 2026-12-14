import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  VisualPlaceholder,
} from '../components/ui/Common';
import { formatDateID, usePageMetadata } from '../lib/utils';
import { fetchArticleBySlugOrId } from '../services/dataService';
import { KnowledgeArticle } from '../types/database';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<KnowledgeArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMetadata(article ? article.title : 'Artikel Keilmuan', article?.excerpt);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      try {
        setLoading(true);
        const found = await fetchArticleBySlugOrId(slug);
        setArticle(found);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat artikel.');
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
  if (!article) {
    return (
      <div className="editorial-container py-12">
        <EmptyState
          title="Artikel Tidak Ditemukan"
          description="Artikel yang Anda cari tidak tersedia atau masih berstatus draft."
          action={
            <Link
              to="/knowledge"
              className="rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white"
            >
              Kembali ke Knowledge Corner
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <article className="editorial-container py-10 max-w-4xl">
      <Link
        to="/knowledge"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#737D8B] hover:text-[#14243A] mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Knowledge Corner
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {article.is_demo && <Badge tone="demo">DEMO</Badge>}
          <Badge tone="maroon">{article.category}</Badge>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] leading-tight">
          {article.title}
        </h1>

        <p className="text-base text-[#737D8B] leading-relaxed">{article.excerpt}</p>

        <div className="flex flex-wrap items-center gap-5 border-y border-[#E7EAF0] py-3.5 text-xs text-[#737D8B]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#14243A]">
            <User className="h-3.5 w-3.5 text-[#7D263C]" /> {article.author_name}
          </span>
          {article.published_at && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> {formatDateID(article.published_at)}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {article.read_time_minutes} menit baca
          </span>
        </div>
      </header>

      <div className="my-8">
        <VisualPlaceholder
          src={article.cover_image_url}
          alt={article.title}
          aspect="aspect-[16/9]"
          label="Visual Artikel"
        />
      </div>

      <div className="editorial-card p-6 sm:p-10">
        <div className="prose max-w-none text-[15px] leading-[1.8] text-[#202833] whitespace-pre-line">
          {article.content}
        </div>
      </div>
    </article>
  );
}