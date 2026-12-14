import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { useLanguage } from '@/context/LanguageContext';
import { api } from '@/lib/api';
import { DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demoData';
import { Brand, Category, Product } from '@/types';

export function ProductsPage() {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || 'all';
  const brand = searchParams.get('brand') || 'all';
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    Promise.allSettled([api.getCategories(), api.getBrands()]).then(([cRes, bRes]) => {
      setCategories(cRes.status === 'fulfilled' && cRes.value.length > 0 ? cRes.value : DEMO_CATEGORIES);
      setBrands(bRes.status === 'fulfilled' && bRes.value.length > 0 ? bRes.value : DEMO_BRANDS);
    });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({
        category,
        brand,
        search,
        minPrice,
        maxPrice,
        sort,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.items);
        setTotalPages(res.totalPages);
        setTotal(res.total);
      })
      .catch(() => {
        if (!active) return;
        let filtered = [...DEMO_PRODUCTS];
        if (category !== 'all') filtered = filtered.filter((p) => p.category_slug === category);
        if (brand !== 'all') filtered = filtered.filter((p) => p.brand_name.toLowerCase() === brand.toLowerCase());
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.name_en.toLowerCase().includes(q) ||
              p.name_te.toLowerCase().includes(q) ||
              p.brand_name.toLowerCase().includes(q)
          );
        }
        if (minPrice) filtered = filtered.filter((p) => p.selling_price >= Number(minPrice));
        if (maxPrice) filtered = filtered.filter((p) => p.selling_price <= Number(maxPrice));
        if (sort === 'price_asc') filtered.sort((a, b) => a.selling_price - b.selling_price);
        if (sort === 'price_desc') filtered.sort((a, b) => b.selling_price - a.selling_price);
        setProducts(filtered);
        setTotal(filtered.length);
        setTotalPages(1);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, brand, search, minPrice, maxPrice, sort, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{t.allProductsTitle}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {total} {lang === 'te' ? 'ఉత్పత్తులు' : 'products'}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', searchInput.trim());
          }}
          className="flex w-full max-w-md gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {t.searchButton}
          </button>
        </form>
      </div>

      {/* Category Pills */}
      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateParam('category', 'all')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            category === 'all'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          {t.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateParam('category', cat.slug)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === cat.slug
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {lang === 'te' ? cat.name_te : cat.name_en}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="mb-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-5">
        <div className="flex items-center gap-2 col-span-2 sm:col-span-1 text-xs font-semibold text-slate-600">
          <SlidersHorizontal className="size-4 text-blue-600" />
          <span>{t.sortBy}</span>
        </div>

        <select
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none"
        >
          <option value="all">{t.allBrands}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={0}
          value={minPrice}
          onChange={(e) => updateParam('minPrice', e.target.value)}
          placeholder={t.minPrice}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none"
        />

        <input
          type="number"
          min={0}
          value={maxPrice}
          onChange={(e) => updateParam('maxPrice', e.target.value)}
          placeholder={t.maxPrice}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none"
        />

        <div className="flex gap-2">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none"
          >
            <option value="newest">{t.sortNewest}</option>
            <option value="price_asc">{t.sortPriceLow}</option>
            <option value="price_desc">{t.sortPriceHigh}</option>
          </select>
          <button
            type="button"
            onClick={clearFilters}
            title={t.clearFilters}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-2.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading...</div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-bold text-slate-900">{t.noProductsTitle}</h2>
          <p className="mt-2 text-sm text-slate-600">{t.noProductsDesc}</p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {t.clearFilters}
            </button>
            <Link
              to="/admin"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {t.addProductsAdmin}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateParam('page', String(p))}
                  className={`size-9 rounded-xl text-xs font-semibold ${
                    p === page
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
