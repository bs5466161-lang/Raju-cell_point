import { Link } from 'react-router-dom';
import { MessageCircle, Eye } from 'lucide-react';
import { Product } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/api';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80';

export function ProductCard({
  product,
  whatsappNumber = '919515245555',
}: {
  product: Product;
  whatsappNumber?: string;
}) {
  const { lang, t } = useLanguage();
  const title = lang === 'te' ? product.name_te || product.name_en : product.name_en;
  const image = product.images?.[0] || FALLBACK_IMG;
  const stockLabel = t.stock[product.availability_status] || t.stock.in_stock;

  const stockBadgeClass =
    product.availability_status === 'out_of_stock'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : product.availability_status === 'limited_stock'
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-slate-50 p-3">
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
        {product.is_demo ? (
          <span className="absolute left-2.5 bottom-2.5 rounded-md bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-300 backdrop-blur-sm">
            {t.demoBadge}
          </span>
        ) : null}
        {product.discount_percent ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
            -{product.discount_percent}%
          </span>
        ) : null}
        <span
          className={`absolute right-2.5 top-2.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stockBadgeClass}`}
        >
          {stockLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
          {product.brand_name}
        </span>
        <Link
          to={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-blue-600 sm:text-base"
        >
          {title}
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-slate-900 sm:text-lg">
            ₹{Number(product.selling_price).toLocaleString('en-IN')}
          </span>
          {product.mrp && product.mrp > product.selling_price ? (
            <span className="text-xs text-slate-400 line-through">
              ₹{Number(product.mrp).toLocaleString('en-IN')}
            </span>
          ) : null}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Eye className="size-3.5" />
            <span className="truncate">{t.viewDetails}</span>
          </Link>
          <a
            href={buildWhatsAppUrl(product, lang, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="size-3.5" />
            <span className="truncate">{t.whatsappEnquire}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
