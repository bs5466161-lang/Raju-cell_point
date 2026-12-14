const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { seedDemoProducts } = require('./demoSeed');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost')
    ? { rejectUnauthorized: false }
    : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function initDb() {
  if (!process.env.DATABASE_URL) {
    console.warn('WARNING: DATABASE_URL is not set. Database queries will fail until configured.');
    return;
  }

  try {
    const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
    }

    // Seed initial admin user if none exists
    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM admin_users');
    if (rows[0].count === 0) {
      const email = process.env.ADMIN_EMAIL || 'admin@rajucellpoint.com';
      const password = process.env.ADMIN_PASSWORD || 'ChangeMeStrongPassword123!';
      const hash = await bcrypt.hash(password, 12);
      await pool.query(
        'INSERT INTO admin_users (email, password_hash, name, role) VALUES ($1, $2, $3, $4)',
        [email.toLowerCase(), hash, 'Raju Cell Point Admin', 'admin']
      );
      console.log(`Seeded initial admin user: ${email}`);
    }
    await seedDemoProducts(pool);
    console.log('PostgreSQL database initialized successfully.');
  } catch (err) {
    console.error('Database initialization error:', err.message);
  }
}

module.exports = { pool, query, initDb };
