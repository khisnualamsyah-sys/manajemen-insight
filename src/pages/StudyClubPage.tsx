import { useEffect, useState } from 'react';
import { StudyClubCard } from '../components/features/Cards';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/Common';
import { STUDY_CLUB_CATEGORIES, usePageMetadata } from '../lib/utils';
import { fetchStudyClubs } from '../services/dataService';
import { StudyClub } from '../types/database';

export function StudyClubPage() {
  usePageMetadata(
    'Study Club',
    'Program diskusi mahasiswa Manajemen Universitas Sunan Gresik mengenai isu bisnis, ekonomi, isu sosial, manajemen, dan teknologi.'
  );

  const [items, setItems] = useState<StudyClub[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchStudyClubs(false);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Study Club.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered =
    topicFilter === 'all' ? items : items.filter((i) => i.topic_category === topicFilter);

  return (
    <div className="editorial-container py-12">
      <div className="border-b border-[#E7EAF0] pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
            Program Diskusi · Tiga Bulan Sekali
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-[#14243A]">Study Club</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#737D8B]">
            Forum diskusi akademik interaktif Departemen Keilmuan yang mengkaji isu bisnis terkini,
            ekonomi, isu sosial, ilmu manajemen, perkembangan teknologi, serta studi kasus aktual.
          </p>
        </div>
        <div className="lg:col-span-4">
          <select
            className="editorial-input"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            aria-label="Filter kategori diskusi"
          >
            <option value="all">Semua Kategori Diskusi</option>
            {STUDY_CLUB_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Belum Ada Agenda Study Club"
            description="Jadwal dan topik diskusi hanya ditampilkan berdasarkan data resmi yang telah dimasukkan oleh admin."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((club) => (
              <StudyClubCard key={club.id} item={club} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}