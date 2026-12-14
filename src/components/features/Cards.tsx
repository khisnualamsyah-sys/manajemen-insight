import { ArrowUpRight, Calendar, Clock, MapPin, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatDateID,
  getActivityStatusLabel,
  getOpportunityStatusTone,
} from '../../lib/utils';
import { KnowledgeArticle, Opportunity, StudyClub, Webinar } from '../../types/database';
import { Badge, VisualPlaceholder } from '../ui/Common';

export function OpportunityCard({ item }: { item: Opportunity }) {
  const statusTone = getOpportunityStatusTone(item.opportunity_status);

  return (
    <article className="editorial-card group flex flex-col overflow-hidden hover:border-[#14243A]/35">
      <div className="p-4 pb-0">
        <VisualPlaceholder src={item.poster_url} alt={item.title} aspect="aspect-[16/10]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.is_demo && <Badge tone="demo">DEMO</Badge>}
          <Badge tone="navy">{item.category}</Badge>
          <Badge tone={statusTone}>{item.opportunity_status}</Badge>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-[#14243A] group-hover:text-[#7D263C] transition-colors line-clamp-2">
          <Link to={`/opportunities/${item.slug}`}>{item.title}</Link>
        </h3>

        <p className="mt-1.5 text-xs font-medium text-[#737D8B]">{item.organizer}</p>

        <p className="mt-3 text-xs leading-relaxed text-[#202833]/85 line-clamp-2">
          {item.description}
        </p>

        <div className="mt-auto pt-4 border-t border-[#E7EAF0] flex items-center justify-between text-xs text-[#737D8B]">
          <span>Tingkat: <strong className="text-[#202833]">{item.level}</strong></span>
          {item.deadline ? (
            <span className="inline-flex items-center gap-1 font-medium text-[#7D263C]">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateID(item.deadline)}
            </span>
          ) : (
            <Link
              to={`/opportunities/${item.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-[#14243A] hover:text-[#7D263C]"
            >
              Detail <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function ArticleCard({ article }: { article: KnowledgeArticle }) {
  return (
    <article className="editorial-card group flex flex-col overflow-hidden hover:border-[#14243A]/35">
      <div className="p-4 pb-0">
        <VisualPlaceholder
          src={article.cover_image_url}
          alt={article.title}
          aspect="aspect-[16/9]"
          label="Ilustrasi Artikel"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          {article.is_demo && <Badge tone="demo">DEMO</Badge>}
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#7D263C]">
            {article.category}
          </span>
        </div>

        <h3 className="mt-2.5 text-base font-bold leading-snug text-[#14243A] group-hover:text-[#7D263C] transition-colors line-clamp-2">
          <Link to={`/knowledge/${article.slug}`}>{article.title}</Link>
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-[#737D8B] line-clamp-3">
          {article.excerpt}
        </p>

        <div className="mt-auto pt-4 border-t border-[#E7EAF0] flex items-center justify-between text-[11px] text-[#737D8B]">
          <span className="inline-flex items-center gap-1 font-medium text-[#202833]">
            <User className="h-3 w-3" /> {article.author_name}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> {article.read_time_minutes} mnt baca
          </span>
        </div>
      </div>
    </article>
  );
}

export function StudyClubCard({ item }: { item: StudyClub }) {
  const tone =
    item.status === 'registration_open'
      ? 'success'
      : item.status === 'upcoming'
      ? 'navy'
      : 'neutral';

  return (
    <article className="editorial-card p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {item.is_demo && <Badge tone="demo">DEMO</Badge>}
          <Badge tone="maroon">{item.topic_category}</Badge>
          <Badge tone={tone}>{getActivityStatusLabel(item.status)}</Badge>
        </div>
        {item.schedule_date && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14243A]">
            <Calendar className="h-3.5 w-3.5 text-[#7D263C]" />
            {formatDateID(item.schedule_date, true)}
          </span>
        )}
      </div>

      <div>
        <h3 className="text-lg font-bold text-[#14243A]">{item.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#202833]/90">{item.description}</p>
      </div>

      {item.discussion_issues && (
        <div className="rounded-md bg-[#F7F8FA] border border-[#E7EAF0] p-3.5 text-xs text-[#202833]">
          <span className="font-semibold text-[#14243A] block mb-1">Fokus Pembahasan:</span>
          {item.discussion_issues}
        </div>
      )}

      {item.discussion_summary && item.status === 'completed' && (
        <div className="rounded-md border border-[#14243A]/15 bg-white p-3.5 text-xs text-[#202833]">
          <span className="font-semibold text-[#7D263C] block mb-1">Ringkasan Hasil Diskusi:</span>
          {item.discussion_summary}
        </div>
      )}

      <div className="mt-auto pt-3 border-t border-[#E7EAF0] flex flex-wrap items-center justify-between gap-3 text-xs">
        {item.location_or_platform && (
          <span className="inline-flex items-center gap-1.5 text-[#737D8B]">
            <MapPin className="h-3.5 w-3.5" /> {item.location_or_platform}
          </span>
        )}
        {item.registration_url && item.status !== 'completed' && (
          <a
            href={item.registration_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-[#14243A] px-3.5 py-2 font-semibold text-white hover:bg-[#1E3452]"
          >
            Daftar Study Club <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}

export function WebinarCard({ item }: { item: Webinar }) {
  const tone =
    item.status === 'registration_open'
      ? 'success'
      : item.status === 'upcoming'
      ? 'navy'
      : 'neutral';

  return (
    <article className="editorial-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
      <div className="md:col-span-4 p-4 bg-[#F7F8FA] border-b md:border-b-0 md:border-r border-[#E7EAF0] flex items-center">
        <VisualPlaceholder src={item.poster_url} alt={item.title} aspect="aspect-[4/5]" label="Poster Webinar" />
      </div>
      <div className="md:col-span-8 p-6 flex flex-col">
        <div className="flex flex-wrap items-center gap-2">
          {item.is_demo && <Badge tone="demo">DEMO</Badge>}
          <Badge tone={tone}>{getActivityStatusLabel(item.status)}</Badge>
          {item.schedule_date && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#737D8B]">
              <Calendar className="h-3.5 w-3.5 text-[#7D263C]" />
              {formatDateID(item.schedule_date, true)}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-xl font-bold text-[#14243A]">{item.title}</h3>
        <p className="mt-1 text-sm font-medium text-[#7D263C]">Tema: {item.theme}</p>

        <div className="mt-4 rounded-md border border-[#E7EAF0] bg-[#F7F8FA] p-4">
          <div className="text-xs font-bold uppercase tracking-[0.06em] text-[#737D8B]">
            Pembicara
          </div>
          <div className="mt-1 text-sm font-bold text-[#14243A]">{item.speaker_name}</div>
          <p className="mt-1 text-xs leading-relaxed text-[#202833]/85">{item.speaker_profile}</p>
        </div>

        <div className="mt-auto pt-5 flex flex-wrap gap-3">
          {item.registration_url && item.status !== 'completed' && (
            <a
              href={item.registration_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3452]"
            >
              Daftar Webinar <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          {item.material_url && (
            <a
              href={item.material_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E7EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#14243A] hover:border-[#14243A]"
            >
              Unduh Materi <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          {item.recording_url && (
            <a
              href={item.recording_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E7EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#7D263C] hover:border-[#7D263C]"
            >
              Lihat Rekaman <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}