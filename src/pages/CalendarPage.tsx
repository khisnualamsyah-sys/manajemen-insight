import { ArrowUpRight, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, EmptyState, ErrorState, LoadingState } from '../components/ui/Common';
import { formatDateID, usePageMetadata } from '../lib/utils';
import { fetchSyncedCalendarEvents } from '../services/dataService';
import { CalendarEventItem } from '../types/database';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function CalendarPage() {
  usePageMetadata(
    'Kalender Informasi',
    'Kalender terpadu deadline kompetisi, jadwal Study Club, Webinar, dan agenda akademik Manajemen Universitas Sunan Gresik.'
  );

  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchSyncedCalendarEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat kalender.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filteredEvents = useMemo(
    () =>
      categoryFilter === 'all' ? events : events.filter((e) => e.category === categoryFilter),
    [events, categoryFilter]
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;

  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = Array(firstDayOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [firstDayOffset, daysInMonth]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const visibleList = selectedDate
    ? filteredEvents.filter((e) => e.event_date === selectedDate)
    : filteredEvents.filter((e) => e.event_date.startsWith(monthPrefix));

  return (
    <div className="editorial-container py-12">
      <div className="border-b border-[#E7EAF0] pb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
            Agenda Tersinkronisasi
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold text-[#14243A]">Kalender Informasi</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737D8B]">
            Menampilkan tenggat kompetisi, jadwal Study Club, Webinar, serta kegiatan keilmuan yang
            tersinkronisasi langsung dengan database platform.
          </p>
        </div>

        <select
          className="editorial-input md:w-60"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter kategori kalender"
        >
          <option value="all">Semua Kategori Agenda</option>
          <option value="Deadline Kompetisi">Deadline Kompetisi</option>
          <option value="Study Club">Study Club</option>
          <option value="Webinar">Webinar</option>
          <option value="Seminar & Lainnya">Seminar & Lainnya</option>
        </select>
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
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 editorial-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-[#14243A] capitalize">
                {new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
                  currentMonth
                )}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate(null);
                    setCurrentMonth(new Date(year, month - 1, 1));
                  }}
                  className="rounded-md border border-[#E7EAF0] p-1.5 hover:bg-[#F7F8FA]"
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4 text-[#14243A]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate(null);
                    setCurrentMonth(new Date(year, month + 1, 1));
                  }}
                  className="rounded-md border border-[#E7EAF0] p-1.5 hover:bg-[#F7F8FA]"
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight className="h-4 w-4 text-[#14243A]" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#737D8B] mb-2">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-14 rounded-md bg-[#F7F8FA]/40" />;
                const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayEvents = filteredEvents.filter((e) => e.event_date === iso);
                const isSelected = selectedDate === iso;

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(isSelected ? null : iso)}
                    className={`h-14 rounded-md border p-1.5 text-left transition-colors flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#14243A] bg-[#14243A] text-white'
                        : 'border-[#E7EAF0] bg-white hover:border-[#14243A]/40'
                    }`}
                  >
                    <span className="text-xs font-semibold">{day}</span>
                    {dayEvents.length > 0 && (
                      <div className="flex items-center gap-1">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected ? 'bg-white' : 'bg-[#7D263C]'
                          }`}
                        />
                        <span className="text-[10px] font-medium truncate">
                          {dayEvents.length} agenda
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#14243A] flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[#7D263C]" />
                {selectedDate ? `Agenda ${formatDateID(selectedDate)}` : 'Daftar Agenda Bulan Ini'}
              </h3>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="text-xs font-semibold text-[#7D263C] hover:underline"
                >
                  Tampilkan Semua
                </button>
              )}
            </div>

            {visibleList.length === 0 ? (
              <EmptyState
                title="Belum Ada Agenda Tercatat"
                description="Kalender hanya menampilkan jadwal resmi yang terinput pada peluang, Study Club, Webinar, atau agenda kalender."
              />
            ) : (
              <div className="space-y-3">
                {visibleList.map((ev) => (
                  <div key={ev.id} className="editorial-card p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={ev.category === 'Deadline Kompetisi' ? 'maroon' : 'navy'}>
                        {ev.category}
                      </Badge>
                      <span className="text-xs font-semibold text-[#14243A]">
                        {formatDateID(ev.event_date)}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#14243A]">{ev.title}</h4>
                    {ev.description && <p className="text-xs text-[#737D8B]">{ev.description}</p>}
                    {ev.related_url && (
                      <div className="pt-1">
                        {ev.related_url.startsWith('/') ? (
                          <Link
                            to={ev.related_url}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14243A] hover:text-[#7D263C]"
                          >
                            Lihat Detail <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <a
                            href={ev.related_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14243A] hover:text-[#7D263C]"
                          >
                            Buka Tautan <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}