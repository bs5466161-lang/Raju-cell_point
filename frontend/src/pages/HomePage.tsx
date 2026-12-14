import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Layers,
  Cpu,
  Store,
  ExternalLink,
  X,
} from 'lucide-react';
import { HaloRingHero } from '@/components/ui/halo-ring-hero';
import { PerspectiveGallery, GalleryItem } from '@/components/ui/perspective-gallery';
import { ProductCard } from '@/components/ProductCard';
import { useLanguage } from '@/context/LanguageContext';
import { api, DEFAULT_SETTINGS } from '@/lib/api';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demoData';
import { BusinessSettings, Category, Product } from '@/types';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80';

const CATEGORY_PHOTOS: Record<string, string> = {
  mobiles: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80',
  'air-conditioners': 'https://images.unsplash.com/photo-1625961332771-3f40b0e2bdcf?auto=format&fit=crop&w=800&q=80',
  televisions: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
  accessories: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
};

export function HomePage() {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.getSettings(), api.getCategories(), api.getProducts({ limit: 20 })]).then(
      ([sRes, cRes, pRes]) => {
        if (!active) return;
        if (sRes.status === 'fulfilled' && sRes.value?.business_name) setSettings(sRes.value);
        if (cRes.status === 'fulfilled' && cRes.value.length > 0) setCategories(cRes.value);
        if (pRes.status === 'fulfilled' && pRes.value.items.length > 0) setProducts(pRes.value.items);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const galleryItems: GalleryItem[] = products.slice(0, 6).map((p) => ({
    id: p.id,
    title: lang === 'te' ? p.name_te || p.name_en : p.name_en,
    subtitle: `${p.brand_name} · ${p.category_slug}`,
    image: p.images?.[0] || FALLBACK_IMG,
    price: Number(p.selling_price),
    originalPrice: p.mrp ? Number(p.mrp) : null,
    category: p.category_slug,
    brand: p.brand_name,
    productSlug: p.slug,
  }));

  const ringCards = Array.from({ length: 16 }, (_, i) => {
    const p = products[i % products.length];
    return p?.images?.[0] || FALLBACK_IMG;
  });

  const whyIcons = [Layers, Cpu, Store, MessageCircle];

  return (
    <main className="min-h-screen bg-[#F3F5F8]">
      {/* 0. Animated 3D Halo Ring Hero */}
      <HaloRingHero
        height="84svh"
        name="RAJU"
        nameSuffix=" CELL POINT"
        cards={ringCards}
        links={[
          { label: t.nav.products, href: '/products' },
          { label: t.nav.mobiles, href: '/products?category=mobiles' },
          { label: t.nav.contact, href: '#contact' },
        ]}
        headline={
          lang === 'te'
            ? [
                [{ text: 'కొత్త ' }, { text: 'స్మార్ట్‌ఫోన్లు', underline: true }, { text: ', ' }, { text: 'స్మార్ట్ టీవీలు', underline: true }],
                [{ text: 'ఏసీలు', underline: true }, { text: ' మరియు ' }, { text: 'యాక్సెసరీలు', underline: true }, { text: '.' }],
              ]
            : [
                [{ text: 'Discover ' }, { text: 'smartphones', underline: true }, { text: ', ' }, { text: 'smart TVs', underline: true }],
                [{ text: 'air conditioners', underline: true }, { text: ' and ' }, { text: 'accessories', underline: true }, { text: '.' }],
              ]
        }
        stats={[
          { value: products.length, suffix: '+', label: lang === 'te' ? 'ఉత్పత్తులు' : 'Products' },
          { value: 4, label: lang === 'te' ? 'వర్గాలు' : 'Categories' },
          { value: 100, suffix: '%', label: lang === 'te' ? 'తెలుగు & ఇంగ్లీష్' : 'Bilingual' },
        ]}
      />

      {/* 1. Split-Layout Business Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D6A84B]/40 bg-amber-50/60 px-3.5 py-1 text-xs font-bold tracking-wider text-[#101827]">
              {t.hero.badge}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#101827] sm:text-5xl">
              {t.hero.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {t.hero.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <span>{t.hero.exploreBtn}</span>
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#101827] transition hover:bg-slate-50"
              >
                <span>{t.hero.contactBtn}</span>
              </a>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setLightboxImg('/images/raju-cell-point-storefront.jpg')}
              className="group block w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-lg transition hover:shadow-xl"
              aria-label="View RAJU CELL POINT storefront photo"
            >
              <img
                src="/images/raju-cell-point-storefront.jpg"
                alt="RAJU CELL POINT Storefront, Malikpuram"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Shop Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#2563EB]/50 hover:shadow-md"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={CATEGORY_PHOTOS[cat.slug] || FALLBACK_IMG}
                  alt={lang === 'te' ? cat.name_te : cat.name_en}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h2 className="text-base font-bold text-[#101827]">
                  {lang === 'te' ? cat.name_te : cat.name_en}
                </h2>
                <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                  {lang === 'te' ? cat.description_te : cat.description_en}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Latest Arrivals */}
      <section id="latest" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#101827] sm:text-3xl">{t.latestArrivals}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.demoNotice}</p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-[#2563EB] hover:underline">
            {t.viewAllProducts} →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={settings.whatsapp_number}
            />
          ))}
        </div>
      </section>

      {/* 4. Featured Electronics (PerspectiveGallery) */}
      {galleryItems.length > 0 && (
        <PerspectiveGallery
          title={t.featuredTitle}
          description={t.featuredSubtitle}
          items={galleryItems}
          onSelect={(item) => navigate(`/products/${item.productSlug}`)}
          className="bg-white"
        />
      )}

      {/* 5. About RAJU CELL POINT & Meet the Proprietor */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-10">
          <button
            type="button"
            onClick={() => setLightboxImg('/images/raju-cell-point-storefront.jpg')}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
          >
            <img
              src="/images/raju-cell-point-storefront.jpg"
              alt="RAJU CELL POINT Storefront"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              {lang === 'te' ? 'రాజు సెల్ పాయింట్ గురించి' : 'About RAJU CELL POINT'}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#101827] sm:text-3xl">
              {lang === 'te'
                ? 'కేవలం మొబైల్ షాప్ మాత్రమే కాదు – నమ్మకానికి చిరునామా!'
                : 'More Than a Mobile Store. A Place Built on Trust.'}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {lang === 'te'
                ? 'మాలికిపురంలోని రాజు సెల్ పాయింట్‌కు స్వాగతం. ఆధునిక టెక్నాలజీని ప్రతి ఒక్కరికీ చేరువ చేయాలనే లక్ష్యంతో మా షాప్‌లో స్మార్ట్‌ఫోన్లు, మొబైల్ యాక్సెసరీస్, స్మార్ట్ టీవీలు, ఎయిర్ కండిషనర్లు వంటి అనేక ఎలక్ట్రానిక్ ఉత్పత్తులను అందిస్తున్నాము. ప్రతి కస్టమర్ మాకు ప్రత్యేకం.'
                : 'Welcome to RAJU CELL POINT, your local destination for modern technology and electronics in Malikpuram, Andhra Pradesh. From the latest smartphones and mobile accessories to smart televisions and air conditioners, we bring technology together under one roof with friendly assistance and honest service.'}
            </p>
            <p className="mt-3 text-sm font-semibold text-[#101827]">
              {lang === 'te'
                ? 'రాజు సెల్ పాయింట్ – మీ టెక్నాలజీ, మా నిబద్ధత!'
                : 'RAJU CELL POINT – Your Technology. Our Commitment.'}
            </p>
          </div>
        </div>

        {/* Meet the Proprietor (Circular Animated Frame) */}
        <div className="mt-8 flex flex-col items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:p-10">
          <div className="relative shrink-0">
            <div className="size-40 overflow-hidden rounded-full ring-4 ring-[#D6A84B]/70 shadow-lg transition-transform duration-500 hover:scale-105 sm:size-48">
              <img
                src="/images/raju-cell-point-proprietor.jpg"
                alt="Proprietor of RAJU CELL POINT"
                loading="lazy"
                className="size-full object-cover"
              />
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#D6A84B]">
              {lang === 'te' ? 'మా యజమానిని పరిచయం చేస్తున్నాము' : 'Meet the Proprietor'}
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#101827] sm:text-2xl">
              {lang === 'te' ? 'రాజు సెల్ పాయింట్ వెనుక ఉన్న వ్యక్తి' : 'The Person Behind RAJU CELL POINT'}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {lang === 'te'
                ? 'ప్రతి వ్యాపారం వెనుక ఒక లక్ష్యం, కృషి, నిబద్ధత ఉంటాయి. కస్టమర్లతో మంచి సంబంధాలను ఏర్పరచుకోవడం, వారికి సరైన ఉత్పత్తులను ఎంచుకోవడంలో సహాయం చేయడం మా యజమాని యొక్క ముఖ్యమైన ఆలోచన.'
                : 'The proprietor of RAJU CELL POINT believes in building meaningful relationships with customers through personal attention, helpful guidance and honest service. For us, a successful business is about creating lasting customer relationships.'}
            </p>
          </div>
        </div>
      </section>

      {/* 6. Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="mb-6 text-center text-2xl font-bold text-[#101827] sm:text-3xl">
          {t.why.title}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.why.items.map((item, idx) => {
            const Icon = whyIcons[idx] || Layers;
            return (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#101827]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Store Location & Contact */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-10">
          <div>
            <h2 className="text-2xl font-bold text-[#101827] sm:text-3xl">{t.contactTitle}</h2>
            <p className="mt-2 text-sm text-slate-600">{t.ratingNote}</p>
            <div className="mt-6 space-y-3 text-sm text-slate-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#2563EB]" />
                <span>{lang === 'te' ? settings.address_te : settings.address_en}</span>
              </p>
              <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="flex items-center gap-2.5 font-semibold hover:text-[#2563EB]">
                <Phone className="size-4 shrink-0 text-[#2563EB]" />
                <span>{settings.phone}</span>
              </a>
              <p className="flex items-center gap-2.5">
                <Clock className="size-4 shrink-0 text-[#2563EB]" />
                <span>{lang === 'te' ? settings.business_hours_te : settings.business_hours_en}</span>
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#101827] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Phone className="size-4" />
                <span>{t.callNow}</span>
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="size-4" />
                <span>{t.whatsappEnquire}</span>
              </a>
              <a
                href={settings.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#101827] hover:bg-slate-50"
              >
                <ExternalLink className="size-4" />
                <span>{t.getDirections}</span>
              </a>
            </div>
          </div>

          <div className="min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <iframe
              title="RAJU CELL POINT Malikpuram Location"
              src="https://www.google.com/maps?q=CR63%2BXP+Malikpuram+Andhra+Pradesh&output=embed"
              className="size-full min-h-[260px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Storefront Photo */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close"
          >
            <X className="size-6" />
          </button>
          <img
            src={lightboxImg}
            alt="RAJU CELL POINT Storefront"
            className="max-h-[90vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </main>
  );
}
