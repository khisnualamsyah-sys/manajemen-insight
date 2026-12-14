import { useEffect, useState } from 'react';
import { WebinarCard } from '../components/features/Cards';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/Common';
import { usePageMetadata } from '../lib/utils';
import { fetchWebinars } from '../services/dataService';
import { Webinar } from '../types/database';

export function WebinarPage() {
  usePageMetadata(
    'Webinar',
    'Informasi webinar akademik dan praktisi Departemen Keilmuan HMP Manajemen Universitas Sunan Gresik.'
  );

  const [items, setItems] = useState<Webinar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchWebinars(false);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data webinar.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const upcoming = items.filter((w) => w.status !== 'completed');
  const archived = items.filter((w) => w.status === 'completed');

  return (
    <div className="editorial-container py-12">
      <div className="border-b border-[#E7EAF0] pb-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
          Program Semesteran · Departemen Keilmuan
        </span>
        <h1 className="mt-1.5 text-3xl font-extrabold text-[#14243A]">Webinar Keilmuan</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#737D8B]">
          Program lanjutan kepengurusan yang dilaksanakan satu semester sekali untuk menghadirkan
          wawasan praktis dan akademik bagi mahasiswa Manajemen Universitas Sunan Gresik.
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
        <div className="mt-10 space-y-14">
          <section>
            <div className="flex items-center gap-3 mb-6">
              <span className="h-2.5 w-2.5 rounded-full bg-[#7D263C]" />
              <h2 className="text-xl font-bold text-[#14243A]">Webinar Mendatang & Aktif</h2>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState
                title="Belum Ada Jadwal Webinar Mendatang"
                description="Informasi tema, pembicara, dan link pendaftaran akan ditampilkan setelah ditetapkan oleh pengurus."
              />
            ) : (
              <div className="space-y-6">
                {upcoming.map((w) => (
                  <WebinarCard key={w.id} item={w} />
                ))}
              </div>
            )}
          </section>

          <section className="pt-10 border-t border-[#E7EAF0]">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-2.5 w-2.5 rounded-full bg-[#737D8B]" />
              <h2 className="text-xl font-bold text-[#737D8B]">Arsip & Dokumentasi Webinar</h2>
            </div>
            {archived.length === 0 ? (
              <EmptyState
                title="Arsip Webinar Belum Tersedia"
                description="Dokumentasi, materi presentasi, dan rekaman webinar yang telah selesai akan diarsipkan di sini."
              />
            ) : (
              <div className="space-y-6 opacity-95">
                {archived.map((w) => (
                  <WebinarCard key={w.id} item={w} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}