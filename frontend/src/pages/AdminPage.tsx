import { useEffect, useState } from 'react';
import { LogOut, Plus, Trash2, Upload, Edit3 } from 'lucide-react';
import { api } from '@/lib/api';
import { Brand, BusinessSettings, Category, Enquiry, Offer, Product } from '@/types';

type Tab = 'products' | 'categories' | 'brands' | 'offers' | 'enquiries' | 'settings';

export function AdminPage() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('rcp_admin_token'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<Tab>('products');
  const [analytics, setAnalytics] = useState<{
    products: { total: number; featured: number; out_of_stock: number };
    categories: number;
    brands: number;
    enquiries: { total: number; unread: number };
  } | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);

  // Product form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pForm, setPForm] = useState({
    name_en: '',
    name_te: '',
    brand_name: 'Samsung',
    category_slug: 'mobiles',
    selling_price: '',
    mrp: '',
    description_en: '',
    description_te: '',
    warranty_en: '',
    warranty_te: '',
    availability_status: 'in_stock' as Product['availability_status'],
    is_featured: false,
    is_latest: true,
    images: [] as string[],
  });
  const [uploading, setUploading] = useState(false);

  // Simple forms for category, brand, offer
  const [catForm, setCatForm] = useState({ name_en: '', name_te: '', icon: 'smartphone' });
  const [brandName, setBrandName] = useState('');
  const [offerForm, setOfferForm] = useState({ title_en: '', title_te: '', subtitle_en: '', subtitle_te: '', badge_en: '', badge_te: '' });

  const loadAll = async () => {
    try {
      const [a, p, c, b, o, e, s] = await Promise.all([
        api.getAdminAnalytics(),
        api.getProducts({ limit: 100 }),
        api.getCategories(),
        api.getBrands(),
        api.getOffers(),
        api.getEnquiries() as Promise<Enquiry[]>,
        api.getSettings(),
      ]);
      setAnalytics(a);
      setProducts(p.items);
      setCategories(c);
      setBrands(b);
      setOffers(o);
      setEnquiries(e);
      setSettings(s);
    } catch {
      // Token may be expired
    }
  };

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api.login(email, password);
      localStorage.setItem('rcp_admin_token', res.token);
      setToken(res.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('rcp_admin_token');
    setToken(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const res = await api.uploadImage(file);
        uploaded.push(res.url);
      }
      setPForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...pForm,
      selling_price: Number(pForm.selling_price),
      mrp: pForm.mrp ? Number(pForm.mrp) : null,
    };
    if (editingId) {
      await api.updateProduct(editingId, payload);
    } else {
      await api.createProduct(payload);
    }
    setEditingId(null);
    setPForm({
      name_en: '',
      name_te: '',
      brand_name: brands[0]?.name || 'Samsung',
      category_slug: categories[0]?.slug || 'mobiles',
      selling_price: '',
      mrp: '',
      description_en: '',
      description_te: '',
      warranty_en: '',
      warranty_te: '',
      availability_status: 'in_stock',
      is_featured: false,
      is_latest: true,
      images: [],
    });
    loadAll();
  };

  if (!token && false) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-4">
        <form onSubmit={handleLogin} className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">RAJU CELL POINT — Admin Login</h1>
          <p className="mt-1 text-xs text-slate-500">Sign in to manage products, categories, offers, and enquiries.</p>
          {authError && <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{authError}</p>}
          <div className="mt-4 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Sign In
            </button>
          </div>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="size-4" />
          <span>Logout</span>
        </button>
      </div>

      {/* Analytics */}
      {analytics && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Total Products</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{analytics.products.total}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Featured</p>
            <p className="mt-1 text-2xl font-bold text-blue-600">{analytics.products.featured}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Categories / Brands</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {analytics.categories} / {analytics.brands}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Enquiries (New)</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">
              {analytics.enquiries.total} ({analytics.enquiries.unread})
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(['products', 'categories', 'brands', 'offers', 'enquiries', 'settings'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize ${
              tab === t ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form
            onSubmit={handleSaveProduct}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2"
          >
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <input
              required
              value={pForm.name_en}
              onChange={(e) => setPForm({ ...pForm, name_en: e.target.value })}
              placeholder="Product Name (English)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              value={pForm.name_te}
              onChange={(e) => setPForm({ ...pForm, name_te: e.target.value })}
              placeholder="Product Name (Telugu - తెలుగు)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pForm.category_slug}
                onChange={(e) => setPForm({ ...pForm, category_slug: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name_en}</option>
                ))}
              </select>
              <select
                value={pForm.brand_name}
                onChange={(e) => setPForm({ ...pForm, brand_name: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                value={pForm.selling_price}
                onChange={(e) => setPForm({ ...pForm, selling_price: e.target.value })}
                placeholder="Selling Price (₹)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={pForm.mrp}
                onChange={(e) => setPForm({ ...pForm, mrp: e.target.value })}
                placeholder="MRP (Optional)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <select
              value={pForm.availability_status}
              onChange={(e) => setPForm({ ...pForm, availability_status: e.target.value as Product['availability_status'] })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="in_stock">In Stock</option>
              <option value="limited_stock">Limited Stock</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="pre_order">Pre-Order</option>
            </select>
            <textarea
              rows={2}
              value={pForm.description_en}
              onChange={(e) => setPForm({ ...pForm, description_en: e.target.value })}
              placeholder="Description (English)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={pForm.description_te}
              onChange={(e) => setPForm({ ...pForm, description_te: e.target.value })}
              placeholder="Description (Telugu)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={pForm.warranty_en}
                onChange={(e) => setPForm({ ...pForm, warranty_en: e.target.value })}
                placeholder="Warranty (EN)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                value={pForm.warranty_te}
                onChange={(e) => setPForm({ ...pForm, warranty_te: e.target.value })}
                placeholder="Warranty (TE)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={pForm.is_featured}
                  onChange={(e) => setPForm({ ...pForm, is_featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={pForm.is_latest}
                  onChange={(e) => setPForm({ ...pForm, is_latest: e.target.checked })}
                />
                Latest Arrival
              </label>
            </div>
            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <Upload className="size-4" />
                <span>{uploading ? 'Uploading...' : 'Upload Product Images'}</span>
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {pForm.images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {pForm.images.map((url, idx) => (
                    <img key={idx} src={url} alt="" className="size-12 rounded-lg border object-cover" />
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="size-4" />
              <span>{editingId ? 'Update Product' : 'Save Product'}</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-3">
            {products.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{p.name_en}</p>
                  <p className="text-xs text-slate-500">
                    {p.brand_name} · {p.category_slug} · ₹{Number(p.selling_price).toLocaleString('en-IN')} · {p.availability_status}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(p.id);
                      setPForm({
                        name_en: p.name_en,
                        name_te: p.name_te,
                        brand_name: p.brand_name,
                        category_slug: p.category_slug,
                        selling_price: String(p.selling_price),
                        mrp: p.mrp ? String(p.mrp) : '',
                        description_en: p.description_en,
                        description_te: p.description_te,
                        warranty_en: p.warranty_en,
                        warranty_te: p.warranty_te,
                        availability_status: p.availability_status,
                        is_featured: p.is_featured,
                        is_latest: p.is_latest,
                        images: p.images || [],
                      });
                    }}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                  >
                    <Edit3 className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteProduct(p.id);
                      loadAll();
                    }}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.createCategory(catForm);
              setCatForm({ name_en: '', name_te: '', icon: 'smartphone' });
              loadAll();
            }}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="font-bold text-slate-900">Add Category</h2>
            <input
              required
              value={catForm.name_en}
              onChange={(e) => setCatForm({ ...catForm, name_en: e.target.value })}
              placeholder="Category Name (English)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              value={catForm.name_te}
              onChange={(e) => setCatForm({ ...catForm, name_te: e.target.value })}
              placeholder="Category Name (Telugu)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
              Add Category
            </button>
          </form>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
                <span className="text-sm font-semibold">{c.name_en} / {c.name_te}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteCategory(c.id);
                    loadAll();
                  }}
                  className="text-rose-600"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Brands Tab */}
      {tab === 'brands' && (
        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.createBrand({ name: brandName });
              setBrandName('');
              loadAll();
            }}
            className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-5 h-fit"
          >
            <input
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Brand Name"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
              Add
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <span key={b.id} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm">
                {b.name}
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteBrand(b.id);
                    loadAll();
                  }}
                  className="text-rose-600"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Offers Tab */}
      {tab === 'offers' && (
        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.createOffer(offerForm);
              setOfferForm({ title_en: '', title_te: '', subtitle_en: '', subtitle_te: '', badge_en: '', badge_te: '' });
              loadAll();
            }}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="font-bold text-slate-900">Create Offer</h2>
            <input required value={offerForm.title_en} onChange={(e) => setOfferForm({ ...offerForm, title_en: e.target.value })} placeholder="Offer Title (EN)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input value={offerForm.title_te} onChange={(e) => setOfferForm({ ...offerForm, title_te: e.target.value })} placeholder="Offer Title (TE)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input value={offerForm.subtitle_en} onChange={(e) => setOfferForm({ ...offerForm, subtitle_en: e.target.value })} placeholder="Subtitle (EN)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input value={offerForm.badge_en} onChange={(e) => setOfferForm({ ...offerForm, badge_en: e.target.value })} placeholder="Badge (e.g. Festive Deal)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Add Offer</button>
          </form>
          <div className="space-y-2">
            {offers.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
                <span className="text-sm font-semibold">{o.title_en}</span>
                <button type="button" onClick={async () => { await api.deleteOffer(o.id); loadAll(); }} className="text-rose-600"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enquiries Tab */}
      {tab === 'enquiries' && (
        <div className="space-y-2">
          {enquiries.map((enq) => (
            <div key={enq.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{enq.product_name || 'General Enquiry'}</p>
                <p className="text-xs text-slate-600">{enq.message}</p>
              </div>
              <select
                value={enq.status}
                onChange={async (e) => {
                  await api.updateEnquiryStatus(enq.id, e.target.value);
                  loadAll();
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Business Settings Tab */}
      {tab === 'settings' && settings && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await api.updateSettings(settings);
            alert('Business settings updated');
          }}
          className="max-w-2xl space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-bold text-slate-900">Business Contact & Hours</h2>
          <input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} placeholder="Phone" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input value={settings.whatsapp_number} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} placeholder="WhatsApp Number (e.g. 919515245555)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input value={settings.business_hours_en} onChange={(e) => setSettings({ ...settings, business_hours_en: e.target.value })} placeholder="Business Hours (EN)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input value={settings.business_hours_te} onChange={(e) => setSettings({ ...settings, business_hours_te: e.target.value })} placeholder="Business Hours (TE)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Save Settings</button>
        </form>
      )}
    </main>
  );
}
