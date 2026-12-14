import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, FileText, Info, X } from 'lucide-react';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'navy' | 'maroon' | 'success' | 'neutral' | 'demo';
}) {
  const styles: Record<string, string> = {
    navy: 'bg-[#14243A]/8 text-[#14243A] border-[#14243A]/15',
    maroon: 'bg-[#7D263C]/10 text-[#7D263C] border-[#7D263C]/20',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    neutral: 'bg-[#F7F8FA] text-[#737D8B] border-[#E7EAF0]',
    demo: 'bg-amber-50 text-amber-800 border-amber-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold tracking-wide border ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function LogoPlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#14243A] text-white font-bold text-sm tracking-tight border border-[#14243A]">
        <span>MI</span>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-bold text-[15px] tracking-[-0.02em] text-[#14243A]">
            MANAJEMEN <span className="text-[#7D263C]">INSIGHT</span>
          </div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#737D8B] mt-1">
            HMP Manajemen · USG
          </div>
        </div>
      )}
    </div>
  );
}

export function OrganizationLogoPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD2DC] bg-[#F7F8FA] p-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-md border border-[#E7EAF0] bg-white text-xs font-bold text-[#14243A]">
        LOGO
      </div>
      <p className="mt-2.5 text-xs font-semibold text-[#202833]">{label}</p>
      <p className="mt-0.5 text-[11px] text-[#737D8B]">Placeholder Logo Resmi (Dapat Diganti)</p>
    </div>
  );
}

export function VisualPlaceholder({
  src,
  alt,
  aspect = 'aspect-[16/10]',
  label = 'Visual / Poster Kegiatan',
}: {
  src?: string | null;
  alt: string;
  aspect?: string;
  label?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`w-full overflow-hidden rounded-md border border-[#E7EAF0] bg-[#F7F8FA] ${aspect}`}>
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${aspect} rounded-md border border-[#E7EAF0] bg-[#F7F8FA] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden`}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-[#14243A]" />
      <FileText className="h-6 w-6 text-[#737D8B]/60 mb-2" strokeWidth={1.5} />
      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737D8B]">
        {label}
      </span>
      <span className="mt-1 text-[11px] text-[#737D8B]/80 max-w-[200px] line-clamp-1">
        Placeholder siap diganti poster resmi
      </span>
    </div>
  );
}

export function LoadingState({ message = 'Memuat informasi...' }: { message?: string }) {
  return (
    <div className="editorial-card p-10 text-center">
      <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#E7EAF0] border-t-[#14243A]" />
      <p className="mt-3 text-sm text-[#737D8B]">{message}</p>
    </div>
  );
}

export function ErrorState({
  message = 'Terjadi kesalahan saat memuat data.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="editorial-card border-[#7D263C]/25 bg-[#F9F1F3]/40 p-8 text-center">
      <AlertCircle className="mx-auto h-7 w-7 text-[#7D263C]" />
      <h3 className="mt-3 text-base font-semibold text-[#14243A]">Gagal Memuat Konten</h3>
      <p className="mt-1 text-sm text-[#737D8B]">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3452]"
        >
          Muat Ulang
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="editorial-card p-10 text-center">
      <Info className="mx-auto h-7 w-7 text-[#737D8B]/70" strokeWidth={1.6} />
      <h3 className="mt-3 text-base font-semibold text-[#14243A]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#737D8B]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243A]/50 p-4 backdrop-blur-[1px]">
      <div className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-lg bg-white border border-[#E7EAF0] shadow-card`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7EAF0] bg-white px-6 py-4">
          <h3 className="text-base font-bold text-[#14243A]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#737D8B] hover:bg-[#F7F8FA] hover:text-[#14243A]"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Hapus',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm text-[#202833] leading-relaxed">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-[#E7EAF0] bg-white px-4 py-2 text-xs font-semibold text-[#202833] hover:bg-[#F7F8FA]"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-md bg-[#7D263C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#96314A]"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-between border-t border-[#E7EAF0] pt-5">
      <p className="text-xs text-[#737D8B]">
        Halaman <span className="font-semibold text-[#202833]">{currentPage}</span> dari {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-md border border-[#E7EAF0] bg-white px-3 py-1.5 text-xs font-medium text-[#202833] hover:bg-[#F7F8FA] disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Sebelumnya
        </button>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-md border border-[#E7EAF0] bg-white px-3 py-1.5 text-xs font-medium text-[#202833] hover:bg-[#F7F8FA] disabled:opacity-40"
        >
          Berikutnya <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function DemoBanner() {
  return (
    <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-xs text-amber-900">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <CheckCircle2 className="h-3.5 w-3.5 text-amber-700" />
        <strong>MODE DEMO:</strong> Kredensial Supabase belum diatur. Data bertanda [DEMO] adalah contoh struktur konten dan perubahan lokal hanya tersimpan sementara di browser.
      </span>
    </div>
  );
}