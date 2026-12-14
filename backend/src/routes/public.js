const express = require('express');
const { query } = require('../config/db');
const { sanitizeText } = require('../utils/sanitize');

const router = express.Router();

router.get('/settings', async (_req, res) => {
  try {
    const { rows } = await query('SELECT * FROM business_settings WHERE id = 1');
    res.json(rows[0] || {});
  } catch (err) {
    console.error('Settings error:', err.message);
    res.status(500).json({ error: 'Failed to load business settings' });
  }
});

router.get('/categories', async (_req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM categories WHERE is_active = TRUE ORDER BY display_order ASC, name_en ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Categories error:', err.message);
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

router.get('/brands', async (_req, res) => {
  try {
    const { rows } = await query('SELECT * FROM brands ORDER BY is_popular DESC, name ASC');
    res.json(rows);
  } catch (err) {
    console.error('Brands error:', err.message);
    res.status(500).json({ error: 'Failed to load brands' });
  }
});

router.get('/offers', async (_req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM offers WHERE is_active = TRUE ORDER BY display_order ASC, created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Offers error:', err.message);
    res.status(500).json({ error: 'Failed to load offers' });
  }
});

router.get('/products', async (req, res) => {
  try {
    const {
      category,
      brand,
      search,
      minPrice,
      maxPrice,
      featured,
      latest,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const conditions = ['is_active = TRUE'];
    const params = [];
    let idx = 1;

    if (category && category !== 'all') {
      conditions.push(`category_slug = $${idx++}`);
      params.push(String(category));
    }

    if (brand && brand !== 'all') {
      conditions.push(`LOWER(brand_name) = LOWER($${idx++})`);
      params.push(String(brand));
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      conditions.push(
        `(name_en ILIKE $${idx} OR name_te ILIKE $${idx} OR brand_name ILIKE $${idx} OR description_en ILIKE $${idx} OR description_te ILIKE $${idx})`
      );
      params.push(term);
      idx++;
    }

    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      conditions.push(`selling_price >= $${idx++}`);
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      conditions.push(`selling_price <= $${idx++}`);
      params.push(Number(maxPrice));
    }

    if (featured === 'true') {
      conditions.push('is_featured = TRUE');
    }

    if (latest === 'true') {
      conditions.push('is_latest = TRUE');
    }

    let orderBy = 'created_at DESC';
    if (sort === 'price_asc') orderBy = 'selling_price ASC';
    else if (sort === 'price_desc') orderBy = 'selling_price DESC';
    else if (sort === 'name_asc') orderBy = 'name_en ASC';

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 12));
    const offset = (pageNum - 1) * limitNum;

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(
      `SELECT COUNT(*)::int AS total FROM products ${whereClause}`,
      params
    );
    const total = countResult.rows[0]?.total || 0;

    const dataResult = await query(
      `SELECT * FROM products ${whereClause} ORDER BY ${orderBy} LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, limitNum, offset]
    );

    res.json({
      items: dataResult.rows,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    console.error('Products list error:', err.message);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

router.get('/products/:slug', async (req, res) => {
  try {
    const slug = sanitizeText(req.params.slug, 180);
    const { rows } = await query(
      'SELECT * FROM products WHERE slug = $1 AND is_active = TRUE LIMIT 1',
      [slug]
    );
    if (!rows[0]) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Product detail error:', err.message);
    res.status(500).json({ error: 'Failed to load product' });
  }
});

router.post('/enquiries', async (req, res) => {
  try {
    const productId = req.body?.product_id || null;
    const productName = sanitizeText(req.body?.product_name, 220);
    const customerName = sanitizeText(req.body?.customer_name, 120);
    const customerPhone = sanitizeText(req.body?.customer_phone, 30);
    const language = req.body?.language === 'te' ? 'te' : 'en';
    const message = sanitizeText(req.body?.message, 2000);

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const { rows } = await query(
      `INSERT INTO enquiries (product_id, product_name, customer_name, customer_phone, language, message)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [productId, productName, customerName, customerPhone, language, message]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Enquiry create error:', err.message);
    res.status(500).json({ error: 'Failed to save enquiry' });
  }
});

module.exports = router;
