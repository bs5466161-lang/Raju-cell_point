import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, MessageCircle, ExternalLink, Instagram } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { BusinessSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/lib/api';

export function Footer({ settings = DEFAULT_SETTINGS }: { settings?: BusinessSettings }) {
  const { lang, t } = useLanguage();
  const s = settings || DEFAULT_SETTINGS;

  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-900 text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <h3 className="text-xl font-bold text-white">
              {lang === 'te' ? s.business_name_te : s.business_name}
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              {lang === 'te' ? s.tagline_te : s.tagline_en}
            </p>
            <p className="mt-4 text-xs text-slate-400">{t.ratingNote}</p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-blue-400" />
              <div>
                <p className="font-semibold text-white">{t.addressLabel}</p>
                <p className="text-slate-300">{lang === 'te' ? s.address_te : s.address_en}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {t.plusCodeLabel}: {s.maps_plus_code}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-blue-400" />
              <div>
                <p className="font-semibold text-white">{t.hoursLabel}</p>
                <p className="text-slate-300">
                  {lang === 'te' ? s.business_hours_te : s.business_hours_en}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={`tel:${s.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <Phone className="size-4" />
              <span>{t.callNow}: {s.phone}</span>
            </a>
            <a
              href={`https://wa.me/${s.whatsapp_number.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="size-4" />
              <span>{t.whatsappEnquire}</span>
            </a>
            <a
              href={s.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <ExternalLink className="size-4" />
              <span>{t.getDirections}</span>
            </a>
            <a
              href="https://www.instagram.com/rajucellpoint_5555/?hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <Instagram className="size-4 text-pink-400" />
              <span>Instagram (@rajucellpoint_5555)</span>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} {s.business_name}. {t.footerRights}</span>
          <Link to="/admin" className="text-slate-400 hover:text-[#D6A84B] transition">
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
