import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { useLanguage } from '@/context/LanguageContext';
import { api, buildWhatsAppUrl } from '@/lib/api';
import { DEMO_PRODUCTS } from '@/lib/demoData';
import { Product } from '@/types';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getProductBySlug(slug)
      .then((p) => {
        setProduct(p);
        setSelectedImage(0);
      })
      .catch(() => setProduct(DEMO_PRODUCTS.find((p) => p.slug === slug) || null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Product not found</h1>
        <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline">
          {t.backToCatalogue}
        </Link>
      </div>
    );
  }

  const title = lang === 'te' ? product.name_te || product.name_en : product.name_en;
  const description = lang === 'te' ? product.description_te || product.description_en : product.description_en;
  const warranty = lang === 'te' ? product.warranty_te || product.warranty_en : product.warranty_en;
  const images = product.images?.length ? product.images : [FALLBACK_IMG];
  const stockLabel = t.stock[product.availability_status] || t.stock.in_stock;

  const whatsappUrl = buildWhatsAppUrl(product, lang);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft className="size-4" />
        <span>{t.backToCatalogue}</span>
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={images[selectedImage] || images[0]}
              alt={title}
              className="size-full object-contain p-4"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`size-20 shrink-0 overflow-hidden rounded-xl border bg-white p-1 ${
                    i === selectedImage ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200'
                  }`}
                >
                  <img src={img} alt={`${title} ${i + 1}`} className="size-full object-cover rounded-lg" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {product.brand_name}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {stockLabel}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              ₹{Number(product.selling_price).toLocaleString('en-IN')}
            </span>
            {product.mrp && product.mrp > product.selling_price ? (
              <span className="text-base text-slate-400 line-through">
                ₹{Number(product.mrp).toLocaleString('en-IN')}
              </span>
            ) : null}
            {product.discount_percent ? (
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                {product.discount_percent}% OFF
              </span>
            ) : null}
          </div>

          {warranty && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
              <ShieldCheck className="size-4 shrink-0 text-blue-600" />
              <span>
                <strong>{t.warranty}:</strong> {warranty}
              </span>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                api
                  .logEnquiry({
                    product_id: product.id,
                    product_name: title,
                    language: lang,
                    message: `WhatsApp enquiry clicked for ${product.name_en}`,
                  })
                  .catch(() => {});
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="size-4" />
              <span>{t.whatsappEnquire}</span>
            </a>
            <a
              href="tel:09515245555"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Phone className="size-4" />
              <span>{t.callNow}</span>
            </a>
          </div>
          <p className="mt-2 text-xs text-slate-500">{t.whatsappNote}</p>

          {description && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="text-base font-bold text-slate-900">{t.description}</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          )}

          {Array.isArray(product.specifications) && product.specifications.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="mb-3 text-base font-bold text-slate-900">{t.specifications}</h2>
              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2 px-4 py-2.5 text-sm">
                    <dt className="font-medium text-slate-500">
                      {lang === 'te' ? spec.label_te || spec.label_en : spec.label_en}
                    </dt>
                    <dd className="font-semibold text-slate-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Suggestions + View All Products */}
      <section className="mt-14 border-t border-slate-200 pt-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {lang === 'te' ? 'మరిన్ని ఉత్పత్తులు' : 'More Suggestions'}
          </h2>
          <Link
            to="/products"
            className="rounded-full bg-[#101827] px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {t.viewAllProducts} →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {DEMO_PRODUCTS.filter((p) => p.slug !== product.slug)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
    </main>
  );
}
