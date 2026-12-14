const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
const { query } = require('../config/db');
const { requireAdmin } = require('../middleware/auth');
const { sanitizeText, slugify } = require('../utils/sanitize');

const router = express.Router();
router.use(requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPEG, PNG, WEBP, and AVIF images are allowed'));
  },
});

router.get('/analytics', async (_req, res) => {
  try {
    const [products, categories, brands, enquiries] = await Promise.all([
      query(`SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_featured = TRUE)::int AS featured,
        COUNT(*) FILTER (WHERE availability_status = 'out_of_stock')::int AS out_of_stock
      FROM products WHERE is_active = TRUE`),
      query('SELECT COUNT(*)::int AS total FROM categories WHERE is_active = TRUE'),
      query('SELECT COUNT(*)::int AS total FROM brands'),
      query(`SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'new')::int AS unread
      FROM enquiries`),
    ]);

    res.json({
      products: products.rows[0],
      categories: categories.rows[0].total,
      brands: brands.rows[0].total,
      enquiries: enquiries.rows[0],
    });
  } catch (err) {
    console.error('Analytics error:', err.message);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const ext = path.extname(req.file.originalname || '.jpg') || '.jpg';
    const filename = `product-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      );
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'product-images';
      const { error } = await supabase.storage
        .from(bucket)
        .upload(filename, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (error) {
        console.error('Supabase upload error:', error.message);
        return res.status(500).json({ error: 'Failed to upload image to Supabase Storage' });
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
      return res.status(201).json({ url: data.publicUrl });
    }

    // Local fallback when Supabase Storage is not configured
    const uploadsDir = path.resolve(__dirname, '../../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadsDir, filename), req.file.buffer);
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return res.status(201).json({ url: `${baseUrl}/uploads/${filename}` });
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ error: err.message || 'Image upload failed' });
  }
});

// Products CRUD
router.post('/products', async (req, res) => {
  try {
    const b = req.body || {};
    const nameEn = sanitizeText(b.name_en, 220);
    const nameTe = sanitizeText(b.name_te, 220) || nameEn;
    const brandName = sanitizeText(b.brand_name, 120);
    const categorySlug = sanitizeText(b.category_slug, 100);
    const sellingPrice = Number(b.selling_price);
    const mrp = b.mrp !== undefined && b.mrp !== '' && b.mrp !== null ? Number(b.mrp) : null;
    const discountPercent =
      b.discount_percent !== undefined && b.discount_percent !== '' && b.discount_percent !== null
        ? parseInt(b.discount_percent, 10)
        : mrp && mrp > sellingPrice
          ? Math.round(((mrp - sellingPrice) / mrp) * 100)
          : null;

    if (!nameEn || !brandName || !categorySlug || Number.isNaN(sellingPrice)) {
      return res.status(400).json({ error: 'name_en, brand_name, category_slug, and selling_price are required' });
    }

    const baseSlug = slugify(b.slug || `${brandName}-${nameEn}`);
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const images = Array.isArray(b.images) ? b.images.filter((u) => typeof u === 'string' && u.trim()) : [];
    const specifications = Array.isArray(b.specifications) ? b.specifications : [];

    const { rows } = await query(
      `INSERT INTO products (
        slug, name_en, name_te, brand_name, category_slug,
        selling_price, mrp, discount_percent, images,
        description_en, description_te, specifications,
        warranty_en, warranty_te, availability_status,
        is_featured, is_latest, is_active
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb,$13,$14,$15,$16,$17,$18)
      RETURNING *`,
      [
        slug,
        nameEn,
        nameTe,
        brandName,
        categorySlug,
        sellingPrice,
        mrp,
        discountPercent,
        JSON.stringify(images),
        sanitizeText(b.description_en, 4000),
        sanitizeText(b.description_te, 4000),
        JSON.stringify(specifications),
        sanitizeText(b.warranty_en, 220),
        sanitizeText(b.warranty_te, 220),
        sanitizeText(b.availability_status || 'in_stock', 40),
        Boolean(b.is_featured),
        b.is_latest !== undefined ? Boolean(b.is_latest) : true,
        b.is_active !== undefined ? Boolean(b.is_active) : true,
      ]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create product error:', err.message);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const b = req.body || {};
    const sellingPrice = Number(b.selling_price);
    const mrp = b.mrp !== undefined && b.mrp !== '' && b.mrp !== null ? Number(b.mrp) : null;
    const discountPercent =
      b.discount_percent !== undefined && b.discount_percent !== '' && b.discount_percent !== null
        ? parseInt(b.discount_percent, 10)
        : mrp && mrp > sellingPrice
          ? Math.round(((mrp - sellingPrice) / mrp) * 100)
          : null;

    const images = Array.isArray(b.images) ? b.images.filter((u) => typeof u === 'string' && u.trim()) : [];
    const specifications = Array.isArray(b.specifications) ? b.specifications : [];

    const { rows } = await query(
      `UPDATE products SET
        name_en = $1,
        name_te = $2,
        brand_name = $3,
        category_slug = $4,
        selling_price = $5,
        mrp = $6,
        discount_percent = $7,
        images = $8::jsonb,
        description_en = $9,
        description_te = $10,
        specifications = $11::jsonb,
        warranty_en = $12,
        warranty_te = $13,
        availability_status = $14,
        is_featured = $15,
        is_latest = $16,
        updated_at = NOW()
      WHERE id = $17
      RETURNING *`,
      [
        sanitizeText(b.name_en, 220),
        sanitizeText(b.name_te, 220),
        sanitizeText(b.brand_name, 120),
        sanitizeText(b.category_slug, 100),
        sellingPrice,
        mrp,
        discountPercent,
        JSON.stringify(images),
        sanitizeText(b.description_en, 4000),
        sanitizeText(b.description_te, 4000),
        JSON.stringify(specifications),
        sanitizeText(b.warranty_en, 220),
        sanitizeText(b.warranty_te, 220),
        sanitizeText(b.availability_status || 'in_stock', 40),
        Boolean(b.is_featured),
        b.is_latest !== undefined ? Boolean(b.is_latest) : true,
        id,
      ]
    );

    if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Update product error:', err.message);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const { rowCount } = await query('DELETE FROM products WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Product not found' });
    res.json({ deleted: true });
  } catch (err) {
    console.error('Delete product error:', err.message);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Categories CRUD
router.post('/categories', async (req, res) => {
  try {
    const b = req.body || {};
    const nameEn = sanitizeText(b.name_en, 120);
    const nameTe = sanitizeText(b.name_te, 120) || nameEn;
    const slug = slugify(b.slug || nameEn);
    if (!nameEn) return res.status(400).json({ error: 'name_en is required' });

    const { rows } = await query(
      `INSERT INTO categories (slug, name_en, name_te, description_en, description_te, icon, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        slug,
        nameEn,
        nameTe,
        sanitizeText(b.description_en, 500),
        sanitizeText(b.description_te, 500),
        sanitizeText(b.icon || 'smartphone', 60),
        parseInt(b.display_order || '0', 10) || 0,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create category error:', err.message);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    await query('DELETE FROM categories WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// Brands CRUD
router.post('/brands', async (req, res) => {
  try {
    const name = sanitizeText(req.body?.name, 120);
    if (!name) return res.status(400).json({ error: 'Brand name is required' });
    const slug = slugify(name);
    const { rows } = await query(
      'INSERT INTO brands (slug, name, is_popular) VALUES ($1, $2, $3) RETURNING *',
      [slug, name, req.body?.is_popular !== undefined ? Boolean(req.body.is_popular) : true]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create brand' });
  }
});

router.delete('/brands/:id', async (req, res) => {
  try {
    await query('DELETE FROM brands WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete brand' });
  }
});

// Offers CRUD
router.post('/offers', async (req, res) => {
  try {
    const b = req.body || {};
    const titleEn = sanitizeText(b.title_en, 200);
    const titleTe = sanitizeText(b.title_te, 200) || titleEn;
    if (!titleEn) return res.status(400).json({ error: 'title_en is required' });

    const { rows } = await query(
      `INSERT INTO offers (title_en, title_te, subtitle_en, subtitle_te, badge_en, badge_te, target_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        titleEn,
        titleTe,
        sanitizeText(b.subtitle_en, 500),
        sanitizeText(b.subtitle_te, 500),
        sanitizeText(b.badge_en, 60),
        sanitizeText(b.badge_te, 60),
        sanitizeText(b.target_url || '/products', 255),
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create offer' });
  }
});

router.delete('/offers/:id', async (req, res) => {
  try {
    await query('DELETE FROM offers WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete offer' });
  }
});

// Business Settings
router.put('/settings', async (req, res) => {
  try {
    const b = req.body || {};
    const { rows } = await query(
      `UPDATE business_settings SET
        business_name = COALESCE($1, business_name),
        business_name_te = COALESCE($2, business_name_te),
        address_en = COALESCE($3, address_en),
        address_te = COALESCE($4, address_te),
        phone = COALESCE($5, phone),
        whatsapp_number = COALESCE($6, whatsapp_number),
        business_hours_en = COALESCE($7, business_hours_en),
        business_hours_te = COALESCE($8, business_hours_te),
        updated_at = NOW()
      WHERE id = 1 RETURNING *`,
      [
        b.business_name ? sanitizeText(b.business_name, 150) : null,
        b.business_name_te ? sanitizeText(b.business_name_te, 150) : null,
        b.address_en ? sanitizeText(b.address_en, 500) : null,
        b.address_te ? sanitizeText(b.address_te, 500) : null,
        b.phone ? sanitizeText(b.phone, 30) : null,
        b.whatsapp_number ? sanitizeText(b.whatsapp_number, 20) : null,
        b.business_hours_en ? sanitizeText(b.business_hours_en, 150) : null,
        b.business_hours_te ? sanitizeText(b.business_hours_te, 150) : null,
      ]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update business settings' });
  }
});

// Enquiries
router.get('/enquiries', async (_req, res) => {
  try {
    const { rows } = await query('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load enquiries' });
  }
});

router.patch('/enquiries/:id', async (req, res) => {
  try {
    const status = sanitizeText(req.body?.status, 32);
    if (!['new', 'contacted', 'closed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const { rows } = await query(
      'UPDATE enquiries SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update enquiry' });
  }
});

module.exports = router;
