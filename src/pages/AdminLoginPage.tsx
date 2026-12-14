import { Lock, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LogoPlaceholder } from '../components/ui/Common';
import { useAuth } from '../context/AuthContext';
import { usePageMetadata } from '../lib/utils';

export function AdminLoginPage() {
  usePageMetadata('Admin Login', 'Portal autentikasi pengurus Departemen Keilmuan MANAJEMEN INSIGHT.');
  const { adminUser, isDemoAuth, signIn, signInDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (adminUser) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      await signIn(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <LogoPlaceholder />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-[#14243A]">Portal Pengurus Keilmuan</h1>
          <p className="mt-1.5 text-xs text-[#737D8B]">
            Akses terbatas untuk admin Departemen Keilmuan HMP Manajemen. Tidak tersedia pendaftaran akun publik.
          </p>
        </div>

        <div className="editorial-card p-7 space-y-5">
          {error && (
            <div className="rounded-md border border-[#7D263C]/30 bg-[#F9F1F3] px-3.5 py-2.5 text-xs font-medium text-[#7D263C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">Email Admin</label>
              <input
                type="email"
                required
                className="editorial-input"
                placeholder="admin@organisasi.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">Kata Sandi</label>
              <input
                type="password"
                required
                className="editorial-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || isDemoAuth}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#14243A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3452] disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" />
              {submitting ? 'Memverifikasi...' : 'Masuk Dashboard'}
            </button>
          </form>

          {isDemoAuth && (
            <div className="border-t border-[#E7EAF0] pt-4 space-y-3">
              <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900">
                <strong>Mode Demo Aktif:</strong> Supabase belum dihubungkan. Anda dapat menguji
                Dashboard Admin menggunakan sesi demo lokal.
              </div>
              <button
                type="button"
                onClick={() => {
                  signInDemo();
                  navigate('/admin', { replace: true });
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-[#14243A] bg-white px-4 py-2.5 text-xs font-semibold text-[#14243A] hover:bg-[#F7F8FA]"
              >
                <ShieldCheck className="h-4 w-4 text-[#7D263C]" />
                Masuk sebagai Admin Demo
              </button>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link to="/" className="text-xs font-medium text-[#737D8B] hover:text-[#14243A]">
            ← Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    </div>
  );
}