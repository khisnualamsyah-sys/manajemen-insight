import { CheckCircle2, Upload } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { isValidHttpUrl, OPPORTUNITY_CATEGORIES } from '../../lib/utils';
import { submitStudentOpportunity, uploadMediaFile } from '../../services/dataService';
import { OpportunityCategory } from '../../types/database';
import { Modal } from '../ui/Common';

export function SubmissionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [submitterName, setSubmitterName] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<OpportunityCategory>('Kompetisi dan Lomba');
  const [description, setDescription] = useState('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [posterFile, setPosterFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function resetForm() {
    setSubmitterName('');
    setTitle('');
    setCategory('Kompetisi dan Lomba');
    setDescription('');
    setOfficialSourceUrl('');
    setRegistrationUrl('');
    setDeadline('');
    setPosterFile(null);
    setError('');
    setSuccess(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (title.trim().length < 5) {
      setError('Judul informasi minimal 5 karakter.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Deskripsi minimal 20 karakter agar informasi mudah dipahami mahasiswa lain.');
      return;
    }
    if (!isValidHttpUrl(officialSourceUrl.trim())) {
      setError('Masukkan link sumber resmi yang valid (diawali https:// atau http://).');
      return;
    }
    if (registrationUrl.trim() && !isValidHttpUrl(registrationUrl.trim())) {
      setError('Format link pendaftaran tidak valid.');
      return;
    }

    try {
      setSubmitting(true);
      let posterUrl: string | null = null;
      if (posterFile) {
        posterUrl = await uploadMediaFile(posterFile, 'submissions');
      }

      await submitStudentOpportunity({
        submitter_name: submitterName.trim() || null,
        title: title.trim(),
        category,
        description: description.trim(),
        official_source_url: officialSourceUrl.trim(),
        registration_url: registrationUrl.trim() || null,
        deadline: deadline || null,
        poster_url: posterUrl,
      });

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim informasi.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Kirim Informasi Peluang & Kompetisi"
    >
      {success ? (
        <div className="py-6 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h4 className="text-lg font-bold text-[#14243A]">Kiriman Diterima untuk Verifikasi</h4>
          <p className="text-sm text-[#737D8B] max-w-md mx-auto">
            Terima kasih atas kontribusi Anda. Informasi berstatus <strong>Pending Review</strong>{' '}
            dan akan ditinjau oleh pengurus Departemen Keilmuan sebelum dipublikasikan.
          </p>
          <button
            type="button"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="mt-2 inline-flex rounded-md bg-[#14243A] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Selesai
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs leading-relaxed text-[#737D8B] rounded-md bg-[#F7F8FA] border border-[#E7EAF0] p-3">
            Setiap informasi yang dikirimkan mahasiswa akan masuk antrean verifikasi admin terlebih
            dahulu untuk memastikan validitas sumber resmi sebelum tampil di platform.
          </p>

          {error && (
            <div className="rounded-md border border-[#7D263C]/30 bg-[#F9F1F3] px-3.5 py-2.5 text-xs font-medium text-[#7D263C]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
                Nama Pengirim (Opsional)
              </label>
              <input
                type="text"
                className="editorial-input"
                placeholder="Nama / Angkatan"
                value={submitterName}
                onChange={(e) => setSubmitterName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
                Kategori *
              </label>
              <select
                className="editorial-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
              >
                {OPPORTUNITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
              Judul Informasi *
            </label>
            <input
              type="text"
              required
              className="editorial-input"
              placeholder="Contoh: Kompetisi Business Plan Nasional..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
              Deskripsi Singkat & Ketentuan *
            </label>
            <textarea
              rows={3}
              required
              className="editorial-input"
              placeholder="Jelaskan penyelenggara, ringkasan kegiatan, serta syarat utama..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
                Link Sumber Resmi *
              </label>
              <input
                type="url"
                required
                className="editorial-input"
                placeholder="https://..."
                value={officialSourceUrl}
                onChange={(e) => setOfficialSourceUrl(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
                Link Pendaftaran (Jika Ada)
              </label>
              <input
                type="url"
                className="editorial-input"
                placeholder="https://..."
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
                Deadline (Jika Diketahui)
              </label>
              <input
                type="date"
                className="editorial-input"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">
                Upload Poster (Opsional, maks 4MB)
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-[#CBD2DC] bg-[#F7F8FA] px-3 py-2 text-xs text-[#737D8B] hover:border-[#14243A]">
                <Upload className="h-4 w-4 text-[#14243A]" />
                <span className="truncate">
                  {posterFile ? posterFile.name : 'Pilih gambar poster (JPG/PNG)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPosterFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-3 border-t border-[#E7EAF0]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E7EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#202833]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-[#14243A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E3452] disabled:opacity-60"
            >
              {submitting ? 'Mengirim...' : 'Kirim untuk Ditinjau'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}