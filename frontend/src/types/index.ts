export type Language = 'en' | 'te';

export interface BusinessSettings {
  id: number;
  business_name: string;
  business_name_te: string;
  tagline_en: string;
  tagline_te: string;
  address_en: string;
  address_te: string;
  phone: string;
  whatsapp_number: string;
  maps_plus_code: string;
  maps_url: string;
  business_hours_en: string;
  business_hours_te: string;
}

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_te: string;
  description_en: string;
  description_te: string;
  icon: string;
  display_order: number;
  is_active: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  logo_url?: string;
  is_popular: boolean;
}

export interface ProductSpec {
  label_en: string;
  label_te: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name_en: string;
  name_te: string;
  brand_name: string;
  category_slug: string;
  selling_price: number;
  mrp: number | null;
  discount_percent: number | null;
  images: string[];
  description_en: string;
  description_te: string;
  specifications: ProductSpec[];
  warranty_en: string;
  warranty_te: string;
  availability_status: 'in_stock' | 'limited_stock' | 'out_of_stock' | 'pre_order';
  stock_quantity?: number;
  is_demo?: boolean;
  is_featured: boolean;
  is_latest: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Offer {
  id: string;
  title_en: string;
  title_te: string;
  subtitle_en: string;
  subtitle_te: string;
  badge_en: string;
  badge_te: string;
  target_url: string;
  is_active: boolean;
}

export interface Enquiry {
  id: string;
  product_id?: string;
  product_name?: string;
  customer_name?: string;
  customer_phone?: string;
  language: Language;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}
