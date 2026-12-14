import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { Badge, OrganizationLogoPlaceholder } from '../components/ui/Common';
import { useSite } from '../context/SiteContext';
import { isValidHttpUrl, usePageMetadata } from '../lib/utils';

export function AboutPage() {
  usePageMetadata(
    'Tentang Platform',
    'Profil Departemen Keilmuan HMP Manajemen Universitas Sunan Gresik periode 2026/2027 dan tujuan platform MANAJEMEN INSIGHT.'
  );

  const { settings } = useSite();

  return (
    <div className="editorial-container py-12 space-y-12">
      <div className="border-b border-[#E7EAF0] pb-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D263C]">
          Identitas & Visi Platform
        </span>
        <h1 className="mt-1.5 text-3xl font-extrabold text-[#14243A]">
          Tentang {settings.platform_name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#737D8B]">
          MANAJEMEN INSIGHT adalah platform pusat informasi akademik, peluang pengembangan diri,
          dan publikasi keilmuan yang dikelola oleh {settings.department_name}{' '}
          {settings.organization_name}, {settings.university_name}, Periode {settings.period}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="editorial-card p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#14243A]">Profil Departemen Keilmuan</h2>
            <p className="text-sm leading-relaxed text-[#202833]">
              Departemen Keilmuan berperan sebagai penggerak budaya literasi, pengembangan kapasitas
              akademik, serta fasilitator informasi kompetisi dan peluang prestasi bagi seluruh
              mahasiswa Program Studi Manajemen {settings.university_name}.
            </p>
            <p className="text-sm leading-relaxed text-[#202833]">
              Seluruh arsitektur platform dirancang untuk mendukung program kerja hasil rapat
              pengurus tanggal 9 Desember 2026 agar terstruktur, berkelanjutan, dan siap
              diteruskan ke kepengurusan periode berikutnya.
            </p>
          </div>

          <div className="editorial-card p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#14243A]">Ruang Lingkup Program Kerja</h2>
            <ul className="space-y-3 text-sm text-[#202833]">
              <li className="border-l-2 border-[#14243A] pl-4">
                <strong className="text-[#14243A]">
                  1. Knowledge Exploration & Opportunity Information (Bulanan)
                </strong>
                <p className="text-xs text-[#737D8B] mt-1">
                  Pusat informasi kompetisi, beasiswa, magang, sertifikasi, konten edukatif
                  manajemen, serta distribusi informasi terverifikasi ke WhatsApp dan Instagram.
                </p>
              </li>
              <li className="border-l-2 border-[#7D263C] pl-4">
                <strong className="text-[#14243A]">2. Study Club (Tiga Bulan Sekali)</strong>
                <p className="text-xs text-[#737D8B] mt-1">
                  Diskusi terarah mengenai isu bisnis terkini, ekonomi, isu sosial, ilmu manajemen,
                  perkembangan teknologi, dan studi kasus aktual.
                </p>
              </li>
              <li className="border-l-2 border-[#14243A] pl-4">
                <strong className="text-[#14243A]">3. Webinar Keilmuan (Satu Semester Sekali)</strong>
                <p className="text-xs text-[#737D8B] mt-1">
                  Seminar daring terstruktur dengan pembicara kompeten disertai arsip materi dan
                  dokumentasi kegiatan.
                </p>
              </li>
              {settings.manajemen_riset_enabled ? (
                <li className="border-l-2 border-emerald-600 pl-4">
                  <strong className="text-[#14243A]">4. Manajemen Riset (Aktif)</strong>
                  <p className="text-xs text-[#737D8B] mt-1">{settings.manajemen_riset_note}</p>
                </li>
              ) : (
                <li className="border-l-2 border-[#CBD2DC] pl-4 opacity-80">
                  <div className="flex items-center gap-2">
                    <strong className="text-[#737D8B]">4. Manajemen Riset</strong>
                    <Badge tone="neutral">Dalam Persiapan</Badge>
                  </div>
                  <p className="text-xs text-[#737D8B] mt-1">{settings.manajemen_riset_note}</p>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="editorial-card p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-[#14243A]">
              Identitas Institusi & Organisasi
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <OrganizationLogoPlaceholder label={settings.university_name} />
              <OrganizationLogoPlaceholder label="HMP Manajemen" />
            </div>
          </div>

          <div className="editorial-card p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-[#14243A]">
              Kontak & Media Sosial Resmi
            </h3>
            <div className="space-y-3 text-xs text-[#202833]">
              <div className="flex items-center gap-3">
                <Instagram className="h-4 w-4 text-[#7D263C]" />
                {isValidHttpUrl(settings.instagram_url) ? (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold hover:text-[#7D263C]"
                  >
                    {settings.instagram_handle || 'Instagram Resmi'}
                  </a>
                ) : (
                  <span className="text-[#737D8B]">{settings.instagram_handle || 'Belum dikonfigurasi'}</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <MessageCircle className="h-4 w-4 text-[#14243A]" />
                {isValidHttpUrl(settings.whatsapp_url) ? (
                  <a
                    href={settings.whatsapp_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold hover:text-[#14243A]"
                  >
                    {settings.whatsapp_number || 'WhatsApp Resmi'}
                  </a>
                ) : (
                  <span className="text-[#737D8B]">{settings.whatsapp_number || 'Belum dikonfigurasi'}</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#737D8B]" />
                <span>{settings.contact_email || 'Belum dikonfigurasi'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}