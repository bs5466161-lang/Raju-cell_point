-- RAJU CELL POINT - PostgreSQL Database Schema
-- Supports English and Telugu (తెలుగు) bilingual electronics retail catalogue

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name VARCHAR(120) NOT NULL DEFAULT 'Admin',
  role VARCHAR(32) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Business Settings (editable via Admin)
CREATE TABLE IF NOT EXISTS business_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  business_name VARCHAR(150) NOT NULL DEFAULT 'RAJU CELL POINT',
  business_name_te VARCHAR(150) NOT NULL DEFAULT 'రాజు సెల్ పాయింట్',
  tagline_en TEXT NOT NULL DEFAULT 'Mobile Phones, Mobile Accessories & Electronics Store',
  tagline_te TEXT NOT NULL DEFAULT 'మొబైల్ ఫోన్లు, మొబైల్ యాక్సెసరీలు & ఎలక్ట్రానిక్స్ స్టోర్',
  address_en TEXT NOT NULL DEFAULT 'Main Road, opposite College College, Malikpuram, Andhra Pradesh – 533253, India',
  address_te TEXT NOT NULL DEFAULT 'మెయిన్ రోడ్, కాలేజ్ ఎదురుగా, మలికిపురం, ఆంధ్రప్రదేశ్ – 533253, ఇండియా',
  phone VARCHAR(30) NOT NULL DEFAULT '095152 45555',
  whatsapp_number VARCHAR(20) NOT NULL DEFAULT '919515245555',
  maps_plus_code VARCHAR(80) NOT NULL DEFAULT 'CR63+XP Malikpuram, Andhra Pradesh',
  maps_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps/search/?api=1&query=CR63%2BXP+Malikpuram+Andhra+Pradesh',
  business_hours_en VARCHAR(150) NOT NULL DEFAULT 'Open daily · Closes at 10:00 PM',
  business_hours_te VARCHAR(150) NOT NULL DEFAULT 'ప్రతిరోజూ తెరిచి ఉంటుంది · రాత్రి 10:00 గంటలకు మూసివేయబడుతుంది',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- 3. Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(100) UNIQUE NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  name_te VARCHAR(120) NOT NULL,
  description_en TEXT DEFAULT '',
  description_te TEXT DEFAULT '',
  icon VARCHAR(60) DEFAULT 'smartphone',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Brands
CREATE TABLE IF NOT EXISTS brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  logo_url TEXT DEFAULT '',
  is_popular BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(180) UNIQUE NOT NULL,
  name_en VARCHAR(220) NOT NULL,
  name_te VARCHAR(220) NOT NULL,
  brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
  brand_name VARCHAR(120) NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  category_slug VARCHAR(100) NOT NULL,
  selling_price NUMERIC(12, 2) NOT NULL CHECK (selling_price >= 0),
  mrp NUMERIC(12, 2) CHECK (mrp IS NULL OR mrp >= 0),
  discount_percent INTEGER CHECK (discount_percent IS NULL OR (discount_percent >= 0 AND discount_percent <= 100)),
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  description_en TEXT NOT NULL DEFAULT '',
  description_te TEXT NOT NULL DEFAULT '',
  specifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  warranty_en VARCHAR(220) DEFAULT '',
  warranty_te VARCHAR(220) DEFAULT '',
  availability_status VARCHAR(40) NOT NULL DEFAULT 'in_stock', -- in_stock, limited_stock, out_of_stock, pre_order
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_latest BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Offers & Banners
CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en VARCHAR(200) NOT NULL,
  title_te VARCHAR(200) NOT NULL,
  subtitle_en TEXT DEFAULT '',
  subtitle_te TEXT DEFAULT '',
  badge_en VARCHAR(60) DEFAULT '',
  badge_te VARCHAR(60) DEFAULT '',
  image_url TEXT DEFAULT '',
  target_url VARCHAR(255) DEFAULT '/products',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Customer Enquiries (logged when customer clicks WhatsApp or submits enquiry)
CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(220),
  customer_name VARCHAR(120),
  customer_phone VARCHAR(30),
  language VARCHAR(10) NOT NULL DEFAULT 'en',
  message TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'new', -- new, contacted, closed
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast filtering and search
CREATE INDEX IF NOT EXISTS idx_products_category_slug ON products(category_slug);
CREATE INDEX IF NOT EXISTS idx_products_brand_name ON products(brand_name);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_selling_price ON products(selling_price);

-- Default Business Settings
INSERT INTO business_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Default Categories
INSERT INTO categories (slug, name_en, name_te, description_en, description_te, icon, display_order)
VALUES
  ('mobiles', 'Mobile Phones', 'మొబైల్ ఫోన్లు', 'Latest smartphones from top brands', 'ప్రముఖ బ్రాండ్ల నుండి తాజా స్మార్ట్‌ఫోన్లు', 'smartphone', 1),
  ('air-conditioners', 'Air Conditioners', 'ఎయిర్ కండిషనర్లు', 'Split, Window & Inverter ACs', 'స్ప్లిట్, విండో & ఇన్వర్టర్ ఏసీలు', 'wind', 2),
  ('televisions', 'Televisions', 'టెలివిజన్లు', 'Smart LED, Android, Google TV, 4K & QLED', 'స్మార్ట్ LED, ఆండ్రాయిడ్, గూగుల్ టీవీ, 4K & QLED', 'tv', 3),
  ('accessories', 'Accessories', 'యాక్సెసరీలు', 'Covers, chargers, earbuds, speakers & smartwatches', 'కవర్లు, ఛార్జర్లు, ఇయర్‌బడ్స్, స్పీకర్లు & స్మార్ట్‌వాచ్‌లు', 'headphones', 4)
ON CONFLICT (slug) DO NOTHING;

-- Default Brands
INSERT INTO brands (slug, name, is_popular)
VALUES
  ('samsung', 'Samsung', TRUE),
  ('apple', 'Apple', TRUE),
  ('vivo', 'Vivo', TRUE),
  ('oppo', 'Oppo', TRUE),
  ('redmi', 'Redmi', TRUE),
  ('realme', 'Realme', TRUE),
  ('oneplus', 'OnePlus', TRUE),
  ('lg', 'LG', TRUE),
  ('sony', 'Sony', TRUE),
  ('voltas', 'Voltas', TRUE),
  ('daikin', 'Daikin', TRUE),
  ('boat', 'boAt', TRUE)
ON CONFLICT (slug) DO NOTHING;
