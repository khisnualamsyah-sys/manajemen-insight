import { Instagram, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { isValidHttpUrl } from '../../lib/utils';
import { LogoPlaceholder } from '../ui/Common';

export function Footer({ onOpenSubmit }: { onOpenSubmit: () => void }) {
  const { settings } = useSite();

  return (
    <footer className="border-t border-[#E7EAF0] bg-white mt-20">
      <div className="editorial-container py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <LogoPlaceholder />
            <p className="text-sm font-medium text-[#14243A]">{settings.tagline}</p>
            <p className="text-xs leading-relaxed text-[#737D8B] max-w-md">
              Platform informasi akademik, kompetisi, Study Club, Webinar, dan literasi keilmuan
              yang dikelola oleh {settings.department_name} {settings.organization_name},{' '}
              {settings.university_name}, Periode {settings.period}.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#14243A]">
              Eksplorasi Platform
            </h4>
            <ul className="space-y-2 text-xs text-[#737D8B]">
              <li><Link to="/opportunities" className="hover:text-[#14243A]">Pusat Peluang & Kompetisi</Link></li>
              <li><Link to="/knowledge" className="hover:text-[#14243A]">Knowledge Corner</Link></li>
              <li><Link to="/study-club" className="hover:text-[#14243A]">Study Club Manajemen</Link></li>
              <li><Link to="/webinar" className="hover:text-[#14243A]">Webinar Keilmuan</Link></li>
              <li><Link to="/calendar" className="hover:text-[#14243A]">Kalender Informasi</Link></li>
              <li><Link to="/about" className="hover:text-[#14243A]">Tentang Departemen</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#14243A]">
              Kontak & Kanal Resmi
            </h4>
            <div className="space-y-2.5 text-xs text-[#737D8B]">
              <div className="flex items-center gap-2">
                <Instagram className="h-4 w-4 text-[#7D263C]" />
                {isValidHttpUrl(settings.instagram_url) ? (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#202833] hover:text-[#7D263C]"
                  >
                    Instagram: {settings.instagram_handle || 'HMP Manajemen'}
                  </a>
                ) : (
                  <span>Instagram: {settings.instagram_handle || 'Belum ditautkan admin'}</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-[#14243A]" />
                {isValidHttpUrl(settings.whatsapp_url) ? (
                  <a
                    href={settings.whatsapp_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#202833] hover:text-[#14243A]"
                  >
                    WhatsApp Resmi: {settings.whatsapp_number || 'Hubungi Admin'}
                  </a>
                ) : (
                  <span>WhatsApp: {settings.whatsapp_number || 'Belum ditautkan admin'}</span>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenSubmit}
                  className="inline-flex items-center rounded-md border border-[#E7EAF0] px-3 py-1.5 text-xs font-semibold text-[#14243A] hover:border-[#14243A]"
                >
                  Kontribusi Informasi Mahasiswa →
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#E7EAF0] pt-6 text-xs text-[#737D8B] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.platform_name} — {settings.department_name}{' '}
            {settings.organization_name} {settings.university_name}.
          </p>
          <p>Periode Kepengurusan {settings.period}</p>
        </div>
      </div>
    </footer>
  );
}