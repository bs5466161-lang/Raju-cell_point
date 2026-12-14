import { BusinessSettings, Category, Brand, Offer, Product, Language } from '@/types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('rcp_admin_token');
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const DEFAULT_SETTINGS: BusinessSettings = {
  id: 1,
  business_name: 'RAJU CELL POINT',
  business_name_te: 'రాజు సెల్ పాయింట్',
  tagline_en: 'Mobile Phones, Mobile Accessories & Electronics Store',
  tagline_te: 'మొబైల్ ఫోన్లు, మొబైల్ యాక్సెసరీలు & ఎలక్ట్రానిక్స్ స్టోర్',
  address_en: 'Main Road, opposite College College, Malikpuram, Andhra Pradesh – 533253, India',
  address_te: 'మెయిన్ రోడ్, కాలేజ్ ఎదురుగా, మలికిపురం, ఆంధ్రప్రదేశ్ – 533253, ఇండియా',
  phone: '095152 45555',
  whatsapp_number: '919515245555',
  maps_plus_code: 'CR63+XP Malikpuram, Andhra Pradesh',
  maps_url: 'https://www.google.com/maps/search/?api=1&query=CR63%2BXP+Malikpuram+Andhra+Pradesh',
  business_hours_en: 'Open daily · Closes at 10:00 PM',
  business_hours_te: 'ప్రతిరోజూ తెరిచి ఉంటుంది · రాత్రి 10:00 గంటలకు మూసివేయబడుతుంది',
};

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
  getSettings: () => request<BusinessSettings>('/settings'),
  getCategories: () => request<Category[]>('/categories'),
  getBrands: () => request<Brand[]>('/brands'),
  getOffers: () => request<Offer[]>('/offers'),
  getProducts: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    });
    return request<{ items: Product[]; total: number; page: number; limit: number; totalPages: number }>(
      `/products?${qs.toString()}`
    );
  },
  getProductBySlug: (slug: string) => request<Product>(`/products/${encodeURIComponent(slug)}`),
  logEnquiry: (payload: {
    product_id?: string;
    product_name?: string;
    language: Language;
    message: string;
  }) => request('/enquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth & Admin
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; email: string; name: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getAdminAnalytics: () =>
    request<{
      products: { total: number; featured: number; out_of_stock: number };
      categories: number;
      brands: number;
      enquiries: { total: number; unread: number };
    }>('/admin/analytics'),
  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return request<{ url: string }>('/admin/upload', { method: 'POST', body: fd });
  },
  createProduct: (data: Partial<Product>) =>
    request<Product>('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: Partial<Product>) =>
    request<Product>(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: string) =>
    request<{ deleted: boolean }>(`/admin/products/${id}`, { method: 'DELETE' }),
  createCategory: (data: Partial<Category>) =>
    request<Category>('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    request<{ deleted: boolean }>(`/admin/categories/${id}`, { method: 'DELETE' }),
  createBrand: (data: { name: string; is_popular?: boolean }) =>
    request<Brand>('/admin/brands', { method: 'POST', body: JSON.stringify(data) }),
  deleteBrand: (id: string) =>
    request<{ deleted: boolean }>(`/admin/brands/${id}`, { method: 'DELETE' }),
  createOffer: (data: Partial<Offer>) =>
    request<Offer>('/admin/offers', { method: 'POST', body: JSON.stringify(data) }),
  deleteOffer: (id: string) =>
    request<{ deleted: boolean }>(`/admin/offers/${id}`, { method: 'DELETE' }),
  updateSettings: (data: Partial<BusinessSettings>) =>
    request<BusinessSettings>('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
  getEnquiries: () => request('/admin/enquiries'),
  updateEnquiryStatus: (id: string, status: string) =>
    request(`/admin/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};
