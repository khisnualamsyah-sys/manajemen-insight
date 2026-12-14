import { Eye, Upload } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Badge, Modal, VisualPlaceholder } from '../../components/ui/Common';
import {
  isValidHttpUrl,
  KNOWLEDGE_CATEGORIES,
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_LEVELS,
  OPPORTUNITY_STATUSES,
  STUDY_CLUB_CATEGORIES,
} from '../../lib/utils';
import { uploadMediaFile } from '../../services/dataService';
import {
  ActivityStatus,
  CalendarEventItem,
  KnowledgeArticle,
  KnowledgeCategory,
  Opportunity,
  OpportunityCategory,
  OpportunityLevel,
  OpportunityStatus,
  PublishStatus,
  StudyClub,
  StudyClubCategory,
  Webinar,
} from '../../types/database';

export function OpportunityFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: Opportunity | null;
  onClose: () => void;
  onSave: (
    payload: Omit<Opportunity, 'id' | 'slug' | 'created_at' | 'updated_at'> & { id?: string }
  ) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<OpportunityCategory>(
    initial?.category ?? 'Kompetisi dan Lomba'
  );
  const [organizer, setOrganizer] = useState(initial?.organizer ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [requirements, setRequirements] = useState(initial?.requirements ?? '');
  const [level, setLevel] = useState<OpportunityLevel>(initial?.level ?? 'Nasional');
  const [openDate, setOpenDate] = useState(initial?.open_date?.slice(0, 10) ?? '');
  const [deadline, setDeadline] = useState(initial?.deadline?.slice(0, 10) ?? '');
  const [officialUrl, setOfficialUrl] = useState(initial?.official_url ?? '');
  const [registrationUrl, setRegistrationUrl] = useState(initial?.registration_url ?? '');
  const [posterUrl, setPosterUrl] = useState(initial?.poster_url ?? '');
  const [opportunityStatus, setOpportunityStatus] = useState<OpportunityStatus>(
    initial?.opportunity_status ?? 'Pendaftaran Dibuka'
  );
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(
    initial?.publish_status ?? 'draft'
  );
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);

  const [previewMode, setPreviewMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file: File | null) {
    if (!file) return;
    try {
      setError('');
      setUploading(true);
      const url = await uploadMediaFile(file, 'posters');
      setPosterUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah poster.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !organizer.trim() || !description.trim()) {
      setError('Judul, penyelenggara, dan deskripsi wajib diisi.');
      return;
    }
    if (officialUrl.trim() && !isValidHttpUrl(officialUrl.trim())) {
      setError('Format URL sumber resmi harus diawali http:// atau https://');
      return;
    }
    if (registrationUrl.trim() && !isValidHttpUrl(registrationUrl.trim())) {
      setError('Format URL pendaftaran harus diawali http:// atau https://');
      return;
    }

    try {
      setSaving(true);
      await onSave({
        id: initial?.id,
        title: title.trim(),
        category,
        organizer: organizer.trim(),
        description: description.trim(),
        requirements: requirements.trim() || null,
        level,
        open_date: openDate || null,
        deadline: deadline || null,
        official_url: officialUrl.trim() || null,
        registration_url: registrationUrl.trim() || null,
        poster_url: posterUrl.trim() || null,
        opportunity_status: opportunityStatus,
        publish_status: publishStatus,
        is_featured: isFeatured,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Informasi Peluang' : 'Tambah Informasi Peluang'}
      maxWidth="max-w-3xl"
    >
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E7EAF0] px-3 py-1.5 text-xs font-semibold text-[#14243A]"
        >
          <Eye className="h-3.5 w-3.5" /> {previewMode ? 'Kembali ke Form' : 'Preview Sebelum Publish'}
        </button>
      </div>

      {previewMode ? (
        <div className="space-y-4 rounded-md border border-[#E7EAF0] bg-[#F7F8FA] p-5">
          <div className="flex flex-wrap gap-2">
            <Badge tone="navy">{category}</Badge>
            <Badge tone="maroon">{opportunityStatus}</Badge>
            <Badge tone="neutral">Tingkat {level}</Badge>
          </div>
          <h3 className="text-xl font-bold text-[#14243A]">{title || '(Tanpa Judul)'}</h3>
          <p className="text-xs text-[#737D8B]">Penyelenggara: {organizer || '-'}</p>
          <VisualPlaceholder src={posterUrl} alt={title} aspect="aspect-[16/9]" />
          <p className="text-sm text-[#202833] whitespace-pre-line">{description}</p>
          {requirements && (
            <div className="bg-white border border-[#E7EAF0] rounded p-3 text-xs whitespace-pre-line">
              <strong>Persyaratan:</strong>
              {'\n'}
              {requirements}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded bg-[#F9F1F3] border border-[#7D263C]/25 p-3 text-xs text-[#7D263C]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Judul *</label>
              <input
                type="text"
                required
                className="editorial-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Kategori *</label>
              <select
                className="editorial-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
              >
                {OPPORTUNITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Penyelenggara *</label>
              <input
                type="text"
                required
                className="editorial-input"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Tingkat *</label>
              <select
                className="editorial-input"
                value={level}
                onChange={(e) => setLevel(e.target.value as OpportunityLevel)}
              >
                {OPPORTUNITY_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Status Pendaftaran</label>
              <select
                className="editorial-input"
                value={opportunityStatus}
                onChange={(e) => setOpportunityStatus(e.target.value as OpportunityStatus)}
              >
                {OPPORTUNITY_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Tanggal Dibuka</label>
              <input
                type="date"
                className="editorial-input"
                value={openDate}
                onChange={(e) => setOpenDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">Deadline (Opsional)</label>
              <input
                type="date"
                className="editorial-input"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">URL Informasi Resmi</label>
              <input
                type="url"
                className="editorial-input"
                placeholder="https://..."
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1">URL Pendaftaran</label>
              <input
                type="url"
                className="editorial-input"
                placeholder="https://..."
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Deskripsi *</label>
            <textarea
              rows={3}
              required
              className="editorial-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Persyaratan</label>
            <textarea
              rows={3}
              className="editorial-input"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Poster / Gambar</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                className="editorial-input"
                placeholder="URL gambar atau unggah file..."
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#14243A]">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Mengunggah...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E7EAF0] pt-4">
            <div className="flex items-center gap-4">
              <select
                className="rounded-md border border-[#E7EAF0] px-3 py-2 text-xs font-semibold text-[#14243A]"
                value={publishStatus}
                onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}
              >
                <option value="draft">Status: Draft</option>
                <option value="published">Status: Published</option>
              </select>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#202833]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Tampilkan sebagai Featured
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-[#E7EAF0] px-4 py-2 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-[#14243A] px-5 py-2 text-xs font-semibold text-white"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}

export function ArticleFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: KnowledgeArticle | null;
  onClose: () => void;
  onSave: (
    payload: Omit<KnowledgeArticle, 'id' | 'slug' | 'created_at' | 'updated_at'> & { id?: string }
  ) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<KnowledgeCategory>(
    initial?.category ?? 'Business and Entrepreneurship'
  );
  const [authorName, setAuthorName] = useState(initial?.author_name ?? 'Departemen Keilmuan');
  const [readTime, setReadTime] = useState(initial?.read_time_minutes ?? 4);
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [coverUrl, setCoverUrl] = useState(initial?.cover_image_url ?? '');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initial?.publish_status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file: File | null) {
    if (!file) return;
    try {
      setError('');
      setUploading(true);
      const url = await uploadMediaFile(file, 'articles');
      setCoverUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      setSaving(true);
      await onSave({
        id: initial?.id,
        title: title.trim(),
        category,
        author_name: authorName.trim(),
        read_time_minutes: Number(readTime) || 4,
        excerpt: excerpt.trim(),
        content: content.trim(),
        cover_image_url: coverUrl.trim() || null,
        publish_status: publishStatus,
        published_at: initial?.published_at ?? null,
        is_featured: isFeatured,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Artikel Knowledge' : 'Tambah Artikel Knowledge'}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded bg-[#F9F1F3] border border-[#7D263C]/25 p-3 text-xs text-[#7D263C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Judul Artikel *</label>
            <input
              type="text"
              required
              className="editorial-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Kategori *</label>
            <select
              className="editorial-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as KnowledgeCategory)}
            >
              {KNOWLEDGE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Penulis / Kontributor *</label>
            <input
              type="text"
              required
              className="editorial-input"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Estimasi Baca (menit)</label>
            <input
              type="number"
              min={1}
              className="editorial-input"
              value={readTime}
              onChange={(e) => setReadTime(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Gambar Artikel</label>
            <div className="flex gap-2">
              <input
                type="text"
                className="editorial-input"
                placeholder="URL gambar"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
              />
              <label className="inline-flex cursor-pointer items-center rounded-md border border-[#E7EAF0] bg-[#F7F8FA] px-3 text-xs font-semibold">
                {uploading ? '...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Ringkasan (Excerpt) *</label>
          <textarea
            rows={2}
            required
            className="editorial-input"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Konten Artikel *</label>
          <textarea
            rows={7}
            required
            className="editorial-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E7EAF0] pt-4">
          <div className="flex items-center gap-4">
            <select
              className="rounded-md border border-[#E7EAF0] px-3 py-2 text-xs font-semibold"
              value={publishStatus}
              onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured Article
            </label>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-md border border-[#E7EAF0] px-4 py-2 text-xs font-semibold">
              Batal
            </button>
            <button type="submit" disabled={saving} className="rounded-md bg-[#14243A] px-5 py-2 text-xs font-semibold text-white">
              {saving ? 'Menyimpan...' : 'Simpan Artikel'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function StudyClubFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: StudyClub | null;
  onClose: () => void;
  onSave: (payload: Omit<StudyClub, 'id' | 'created_at' | 'updated_at'> & { id?: string }) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [topicCategory, setTopicCategory] = useState<StudyClubCategory>(
    initial?.topic_category ?? 'Business'
  );
  const [description, setDescription] = useState(initial?.description ?? '');
  const [issues, setIssues] = useState(initial?.discussion_issues ?? '');
  const [scheduleDate, setScheduleDate] = useState(initial?.schedule_date?.slice(0, 16) ?? '');
  const [location, setLocation] = useState(initial?.location_or_platform ?? '');
  const [registrationUrl, setRegistrationUrl] = useState(initial?.registration_url ?? '');
  const [status, setStatus] = useState<ActivityStatus>(initial?.status ?? 'upcoming');
  const [summary, setSummary] = useState(initial?.discussion_summary ?? '');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initial?.publish_status ?? 'draft');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (registrationUrl.trim() && !isValidHttpUrl(registrationUrl.trim())) {
      setError('Link pendaftaran harus diawali http:// atau https://');
      return;
    }

    try {
      setSaving(true);
      await onSave({
        id: initial?.id,
        title: title.trim(),
        topic_category: topicCategory,
        description: description.trim(),
        discussion_issues: issues.trim() || null,
        schedule_date: scheduleDate ? new Date(scheduleDate).toISOString() : null,
        location_or_platform: location.trim() || null,
        registration_url: registrationUrl.trim() || null,
        status,
        poster_url: initial?.poster_url ?? null,
        documentation_urls: initial?.documentation_urls ?? [],
        discussion_summary: summary.trim() || null,
        publish_status: publishStatus,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan Study Club.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Agenda Study Club' : 'Tambah Agenda Study Club'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded bg-[#F9F1F3] border border-[#7D263C]/25 p-3 text-xs text-[#7D263C]">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Judul Kegiatan *</label>
          <input
            type="text"
            required
            className="editorial-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Kategori Diskusi *</label>
            <select
              className="editorial-input"
              value={topicCategory}
              onChange={(e) => setTopicCategory(e.target.value as StudyClubCategory)}
            >
              {STUDY_CLUB_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Status Kegiatan</label>
            <select
              className="editorial-input"
              value={status}
              onChange={(e) => setStatus(e.target.value as ActivityStatus)}
            >
              <option value="upcoming">Upcoming</option>
              <option value="registration_open">Registration Open</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Jadwal Pelaksanaan</label>
            <input
              type="datetime-local"
              className="editorial-input"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Lokasi / Platform</label>
            <input
              type="text"
              className="editorial-input"
              placeholder="Ruang Kelas / Zoom Meeting"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Link Pendaftaran</label>
          <input
            type="url"
            className="editorial-input"
            placeholder="https://..."
            value={registrationUrl}
            onChange={(e) => setRegistrationUrl(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Deskripsi Program *</label>
          <textarea
            rows={3}
            required
            className="editorial-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Fokus Isu / Topik Pembahasan</label>
          <textarea
            rows={2}
            className="editorial-input"
            value={issues}
            onChange={(e) => setIssues(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">
            Resume / Hasil Diskusi (Untuk status Completed)
          </label>
          <textarea
            rows={3}
            className="editorial-input"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between border-t border-[#E7EAF0] pt-4">
          <select
            className="rounded-md border border-[#E7EAF0] px-3 py-2 text-xs font-semibold"
            value={publishStatus}
            onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>

          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-md border border-[#E7EAF0] px-4 py-2 text-xs font-semibold">
              Batal
            </button>
            <button type="submit" disabled={saving} className="rounded-md bg-[#14243A] px-5 py-2 text-xs font-semibold text-white">
              {saving ? 'Menyimpan...' : 'Simpan Study Club'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function WebinarFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: Webinar | null;
  onClose: () => void;
  onSave: (payload: Omit<Webinar, 'id' | 'created_at' | 'updated_at'> & { id?: string }) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [theme, setTheme] = useState(initial?.theme ?? '');
  const [speakerName, setSpeakerName] = useState(initial?.speaker_name ?? '');
  const [speakerProfile, setSpeakerProfile] = useState(initial?.speaker_profile ?? '');
  const [posterUrl, setPosterUrl] = useState(initial?.poster_url ?? '');
  const [scheduleDate, setScheduleDate] = useState(initial?.schedule_date?.slice(0, 16) ?? '');
  const [registrationUrl, setRegistrationUrl] = useState(initial?.registration_url ?? '');
  const [materialUrl, setMaterialUrl] = useState(initial?.material_url ?? '');
  const [recordingUrl, setRecordingUrl] = useState(initial?.recording_url ?? '');
  const [status, setStatus] = useState<ActivityStatus>(initial?.status ?? 'upcoming');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initial?.publish_status ?? 'draft');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file: File | null) {
    if (!file) return;
    try {
      setError('');
      setUploading(true);
      const url = await uploadMediaFile(file, 'webinars');
      setPosterUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah poster.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (registrationUrl.trim() && !isValidHttpUrl(registrationUrl.trim())) {
      setError('Link registrasi harus diawali http:// atau https://');
      return;
    }

    try {
      setSaving(true);
      await onSave({
        id: initial?.id,
        title: title.trim(),
        theme: theme.trim(),
        speaker_name: speakerName.trim(),
        speaker_profile: speakerProfile.trim(),
        speaker_photo_url: initial?.speaker_photo_url ?? null,
        poster_url: posterUrl.trim() || null,
        schedule_date: scheduleDate ? new Date(scheduleDate).toISOString() : null,
        registration_url: registrationUrl.trim() || null,
        status,
        documentation_urls: initial?.documentation_urls ?? [],
        material_url: materialUrl.trim() || null,
        recording_url: recordingUrl.trim() || null,
        publish_status: publishStatus,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan webinar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Webinar' : 'Tambah Webinar'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded bg-[#F9F1F3] border border-[#7D263C]/25 p-3 text-xs text-[#7D263C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Judul Webinar *</label>
            <input type="text" required className="editorial-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Tema Webinar *</label>
            <input type="text" required className="editorial-input" value={theme} onChange={(e) => setTheme(e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Nama Pembicara *</label>
            <input type="text" required className="editorial-input" value={speakerName} onChange={(e) => setSpeakerName(e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Status</label>
            <select className="editorial-input" value={status} onChange={(e) => setStatus(e.target.value as ActivityStatus)}>
              <option value="upcoming">Upcoming</option>
              <option value="registration_open">Registration Open</option>
              <option value="completed">Completed (Arsip)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Jadwal & Waktu</label>
            <input type="datetime-local" className="editorial-input" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Link Registrasi</label>
            <input type="url" className="editorial-input" placeholder="https://..." value={registrationUrl} onChange={(e) => setRegistrationUrl(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Profil Pembicara *</label>
          <textarea rows={3} required className="editorial-input" value={speakerProfile} onChange={(e) => setSpeakerProfile(e.target.value)} />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Poster Webinar</label>
          <div className="flex gap-2">
            <input type="text" className="editorial-input" placeholder="URL poster" value={posterUrl} onChange={(e) => setPosterUrl(e.target.value)} />
            <label className="inline-flex cursor-pointer items-center rounded-md border border-[#E7EAF0] bg-[#F7F8FA] px-3 text-xs font-semibold">
              {uploading ? '...' : 'Upload'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Link Materi (Opsional)</label>
            <input type="url" className="editorial-input" placeholder="https://..." value={materialUrl} onChange={(e) => setMaterialUrl(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Link Rekaman (Opsional)</label>
            <input type="url" className="editorial-input" placeholder="https://..." value={recordingUrl} onChange={(e) => setRecordingUrl(e.target.value)} />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#E7EAF0] pt-4">
          <select className="rounded-md border border-[#E7EAF0] px-3 py-2 text-xs font-semibold" value={publishStatus} onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>

          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-md border border-[#E7EAF0] px-4 py-2 text-xs font-semibold">Batal</button>
            <button type="submit" disabled={saving} className="rounded-md bg-[#14243A] px-5 py-2 text-xs font-semibold text-white">
              {saving ? 'Menyimpan...' : 'Simpan Webinar'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function CalendarEventFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: CalendarEventItem | null;
  onClose: () => void;
  onSave: (payload: Omit<CalendarEventItem, 'id' | 'created_at'> & { id?: string }) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<CalendarEventItem['category']>(
    initial?.category ?? 'Seminar & Lainnya'
  );
  const [eventDate, setEventDate] = useState(initial?.event_date ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [relatedUrl, setRelatedUrl] = useState(initial?.related_url ?? '');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initial?.publish_status ?? 'published');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      setSaving(true);
      await onSave({
        id: initial?.id,
        title: title.trim(),
        category,
        event_date: eventDate,
        description: description.trim() || null,
        location: location.trim() || null,
        related_url: relatedUrl.trim() || null,
        publish_status: publishStatus,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan agenda.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Agenda Kalender' : 'Tambah Agenda Kalender'} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded bg-[#F9F1F3] border border-[#7D263C]/25 p-3 text-xs text-[#7D263C]">
            {error}
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Judul Agenda *</label>
          <input type="text" required className="editorial-input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Kategori</label>
            <select className="editorial-input" value={category} onChange={(e) => setCategory(e.target.value as CalendarEventItem['category'])}>
              <option value="Deadline Kompetisi">Deadline Kompetisi</option>
              <option value="Study Club">Study Club</option>
              <option value="Webinar">Webinar</option>
              <option value="Seminar & Lainnya">Seminar & Lainnya</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1">Tanggal *</label>
            <input type="date" required className="editorial-input" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Lokasi / Platform</label>
          <input type="text" className="editorial-input" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Tautan Terkait (Opsional)</label>
          <input type="url" className="editorial-input" placeholder="https://..." value={relatedUrl} onChange={(e) => setRelatedUrl(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#14243A] mb-1">Deskripsi</label>
          <textarea rows={2} className="editorial-input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="flex items-center justify-between border-t border-[#E7EAF0] pt-4">
          <select className="rounded-md border border-[#E7EAF0] px-3 py-2 text-xs font-semibold" value={publishStatus} onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-md border border-[#E7EAF0] px-4 py-2 text-xs font-semibold">Batal</button>
            <button type="submit" disabled={saving} className="rounded-md bg-[#14243A] px-5 py-2 text-xs font-semibold text-white">Simpan</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}