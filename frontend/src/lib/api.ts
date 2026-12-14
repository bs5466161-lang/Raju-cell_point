import { BusinessSettings, Category, Brand, Offer, Product, Language, Enquiry } from '@/types';
import { DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demoData';

const KEYS = {
  PRODUCTS: 'rcp_demo_products',
  CATEGORIES: 'rcp_demo_categories',
  BRANDS: 'rcp_demo_brands',
  OFFERS: 'rcp_demo_offers',
  SETTINGS: 'rcp_demo_settings',
  ENQUIRIES: 'rcp_demo_enquiries',
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  id: 1,
  business_name: 'RAJU CELL POINT',
  business_name_te: 'రాజు సెల్ పాయింట్',
  tagline_en: 'Technology Meets Your Everyday Life.',
  tagline_te: 'మీ ప్రతి అవసరానికి ఆధునిక టెక్నాలజీ.',
  address_en: 'Main Road, opposite College College, Malikpuram, Andhra Pradesh – 533253, India',
  address_te: 'మెయిన్ రోడ్, కాలేజ్ ఎదురుగా, మలికిపురం, ఆంధ్రప్రదేశ్ – 533253, ఇండియా',
  phone: '095152 45555',
  whatsapp_number: '919515245555',
  maps_plus_code: 'CR63+XP Malikpuram, Andhra Pradesh',
  maps_url: 'https://www.google.com/maps/search/?api=1&query=CR63%2BXP+Malikpuram+Andhra+Pradesh',
  business_hours_en: 'Open daily · Closes at 10:00 PM',
  business_hours_te: 'ప్రతిరోజూ తెరిచి ఉంటుంది · రాత్రి 10:00 గంటలకు మూసివేయబడుతుంది',
};

function loadStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

function saveStore<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function buildWhatsAppUrl(
  product: { name_en: string; name_te: string; brand_name: string; category_slug: string; selling_price?: number },
  lang: Language,
  whatsappNumber = '919515245555'
) {
  const cleanNumber = whatsappNumber.replace(/\D/g, '');
  const priceText = product.selling_price ? `₹${Number(product.selling_price).toLocaleString('en-IN')}` : '';
  const msg =
    lang === 'te'
      ? `నమస్కారం RAJU CELL POINT, నాకు ఈ ఉత్పత్తి గురించి వివరాలు కావాలి:\nఉత్పత్తి: ${product.name_te || product.name_en}\nబ్రాండ్: ${product.brand_name}\nవర్గం: ${product.category_slug}${priceText ? `\nధర: ${priceText}` : ''}`
      : `Hello RAJU CELL POINT, I would like to enquire about this product:\nProduct: ${product.name_en}\nBrand: ${product.brand_name}\nCategory: ${product.category_slug}${priceText ? `\nPrice: ${priceText}` : ''}`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
}

export const api = {
  getSettings: async () => loadStore<BusinessSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS),
  getCategories: async () => loadStore<Category[]>(KEYS.CATEGORIES, DEMO_CATEGORIES),
  getBrands: async () => loadStore<Brand[]>(KEYS.BRANDS, DEMO_BRANDS),
  getOffers: async () => loadStore<Offer[]>(KEYS.OFFERS, []),

  getProducts: async (params: Record<string, string | number | boolean | undefined> = {}) => {
    let items = loadStore<Product[]>(KEYS.PRODUCTS, DEMO_PRODUCTS);
    const { category, brand, search, minPrice, maxPrice, featured, latest, sort = 'newest', page = 1, limit = 12 } = params;

    if (category && category !== 'all') items = items.filter((p) => p.category_slug === String(category));
    if (brand && brand !== 'all') items = items.filter((p) => p.brand_name.toLowerCase() === String(brand).toLowerCase());
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name_en.toLowerCase().includes(q) ||
          p.name_te.toLowerCase().includes(q) ||
          p.brand_name.toLowerCase().includes(q)
      );
    }
    if (minPrice !== undefined && minPrice !== '') items = items.filter((p) => p.selling_price >= Number(minPrice));
    if (maxPrice !== undefined && maxPrice !== '') items = items.filter((p) => p.selling_price <= Number(maxPrice));
    if (featured === true || featured === 'true') items = items.filter((p) => p.is_featured);
    if (latest === true || latest === 'true') items = items.filter((p) => p.is_latest);

    if (sort === 'price_asc') items = [...items].sort((a, b) => a.selling_price - b.selling_price);
    else if (sort === 'price_desc') items = [...items].sort((a, b) => b.selling_price - a.selling_price);

    const pNum = Math.max(1, Number(page) || 1);
    const lNum = Math.max(1, Number(limit) || 12);
    const total = items.length;
    const paged = items.slice((pNum - 1) * lNum, pNum * lNum);

    return { items: paged, total, page: pNum, limit: lNum, totalPages: Math.max(1, Math.ceil(total / lNum)) };
  },

  getProductBySlug: async (slug: string) => {
    const items = loadStore<Product[]>(KEYS.PRODUCTS, DEMO_PRODUCTS);
    const found = items.find((p) => p.slug === slug);
    if (!found) throw new Error('Product not found');
    return found;
  },

  logEnquiry: async (payload: { product_id?: string; product_name?: string; language: Language; message: string }) => {
    const list = loadStore<Enquiry[]>(KEYS.ENQUIRIES, []);
    const next: Enquiry = {
      id: `enq-${Date.now()}`,
      ...payload,
      status: 'new',
      created_at: new Date().toISOString(),
    };
    saveStore(KEYS.ENQUIRIES, [next, ...list]);
    return next;
  },

  login: async (email: string) => ({
    token: 'demo-token',
    user: { id: 'demo-admin', email, name: 'Admin' },
  }),

  getAdminAnalytics: async () => {
    const products = loadStore<Product[]>(KEYS.PRODUCTS, DEMO_PRODUCTS);
    const categories = loadStore<Category[]>(KEYS.CATEGORIES, DEMO_CATEGORIES);
    const brands = loadStore<Brand[]>(KEYS.BRANDS, DEMO_BRANDS);
    const enquiries = loadStore<Enquiry[]>(KEYS.ENQUIRIES, []);
    return {
      products: {
        total: products.length,
        featured: products.filter((p) => p.is_featured).length,
        out_of_stock: products.filter((p) => p.availability_status === 'out_of_stock').length,
      },
      categories: categories.length,
      brands: brands.length,
      enquiries: {
        total: enquiries.length,
        unread: enquiries.filter((e) => e.status === 'new').length,
      },
    };
  },

  uploadImage: async (file: File) =>
    new Promise<{ url: string }>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: String(reader.result) });
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    }),

  createProduct: async (data: Partial<Product>) => {
    const list = loadStore<Product[]>(KEYS.PRODUCTS, DEMO_PRODUCTS);
    const slug = `${(data.name_en || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    const next: Product = {
      id: `prod-${Date.now()}`,
      slug,
      name_en: data.name_en || 'New Product',
      name_te: data.name_te || data.name_en || 'కొత్త ఉత్పత్తి',
      brand_name: data.brand_name || 'Samsung',
      category_slug: data.category_slug || 'mobiles',
      selling_price: Number(data.selling_price || 0),
      mrp: data.mrp ? Number(data.mrp) : null,
      discount_percent: data.mrp && Number(data.mrp) > Number(data.selling_price)
        ? Math.round(((Number(data.mrp) - Number(data.selling_price)) / Number(data.mrp)) * 100)
        : null,
      images: data.images || [],
      description_en: data.description_en || '',
      description_te: data.description_te || '',
      specifications: data.specifications || [],
      warranty_en: data.warranty_en || '',
      warranty_te: data.warranty_te || '',
      availability_status: data.availability_status || 'in_stock',
      is_demo: true,
      is_featured: Boolean(data.is_featured),
      is_latest: data.is_latest !== undefined ? Boolean(data.is_latest) : true,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    saveStore(KEYS.PRODUCTS, [next, ...list]);
    return next;
  },

  updateProduct: async (id: string, data: Partial<Product>) => {
    const list = loadStore<Product[]>(KEYS.PRODUCTS, DEMO_PRODUCTS);
    const updated = list.map((p) => (p.id === id ? { ...p, ...data } : p));
    saveStore(KEYS.PRODUCTS, updated);
    return updated.find((p) => p.id === id) as Product;
  },

  deleteProduct: async (id: string) => {
    const list = loadStore<Product[]>(KEYS.PRODUCTS, DEMO_PRODUCTS);
    saveStore(KEYS.PRODUCTS, list.filter((p) => p.id !== id));
    return { deleted: true };
  },

  createCategory: async (data: Partial<Category>) => {
    const list = loadStore<Category[]>(KEYS.CATEGORIES, DEMO_CATEGORIES);
    const next: Category = {
      id: `cat-${Date.now()}`,
      slug: (data.name_en || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name_en: data.name_en || '',
      name_te: data.name_te || data.name_en || '',
      description_en: data.description_en || '',
      description_te: data.description_te || '',
      icon: data.icon || 'smartphone',
      display_order: list.length + 1,
      is_active: true,
    };
    saveStore(KEYS.CATEGORIES, [...list, next]);
    return next;
  },

  deleteCategory: async (id: string) => {
    const list = loadStore<Category[]>(KEYS.CATEGORIES, DEMO_CATEGORIES);
    saveStore(KEYS.CATEGORIES, list.filter((c) => c.id !== id));
    return { deleted: true };
  },

  createBrand: async (data: { name: string; is_popular?: boolean }) => {
    const list = loadStore<Brand[]>(KEYS.BRANDS, DEMO_BRANDS);
    const next: Brand = {
      id: `b-${Date.now()}`,
      slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: data.name,
      is_popular: data.is_popular ?? true,
    };
    saveStore(KEYS.BRANDS, [...list, next]);
    return next;
  },

  deleteBrand: async (id: string) => {
    const list = loadStore<Brand[]>(KEYS.BRANDS, DEMO_BRANDS);
    saveStore(KEYS.BRANDS, list.filter((b) => b.id !== id));
    return { deleted: true };
  },

  createOffer: async (data: Partial<Offer>) => {
    const list = loadStore<Offer[]>(KEYS.OFFERS, []);
    const next: Offer = {
      id: `off-${Date.now()}`,
      title_en: data.title_en || '',
      title_te: data.title_te || data.title_en || '',
      subtitle_en: data.subtitle_en || '',
      subtitle_te: data.subtitle_te || '',
      badge_en: data.badge_en || '',
      badge_te: data.badge_te || '',
      target_url: data.target_url || '/products',
      is_active: true,
    };
    saveStore(KEYS.OFFERS, [next, ...list]);
    return next;
  },

  deleteOffer: async (id: string) => {
    const list = loadStore<Offer[]>(KEYS.OFFERS, []);
    saveStore(KEYS.OFFERS, list.filter((o) => o.id !== id));
    return { deleted: true };
  },

  updateSettings: async (data: Partial<BusinessSettings>) => {
    const current = loadStore<BusinessSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
    const next = { ...current, ...data };
    saveStore(KEYS.SETTINGS, next);
    return next;
  },

  getEnquiries: async () => loadStore<Enquiry[]>(KEYS.ENQUIRIES, []),

  updateEnquiryStatus: async (id: string, status: string) => {
    const list = loadStore<Enquiry[]>(KEYS.ENQUIRIES, []);
    const updated = list.map((e) => (e.id === id ? { ...e, status: status as Enquiry['status'] } : e));
    saveStore(KEYS.ENQUIRIES, updated);
    return updated.find((e) => e.id === id);
  },
};
