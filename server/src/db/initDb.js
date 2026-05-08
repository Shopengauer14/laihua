const bcrypt = require("bcrypt");
const universities = require("../data/universities");
const { pool, isPostgresEnabled } = require("./pool");
const { initializeStore } = require("../utils/fileStore");

async function createTables() {
  await pool.query("CREATE EXTENSION IF NOT EXISTS pgcrypto");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
      first_name TEXT,
      last_name TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS universities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT,
      specialties JSONB DEFAULT '[]'::jsonb,
      min_score NUMERIC,
      study_formats JSONB DEFAULT '[]'::jsonb,
      study_levels JSONB DEFAULT '[]'::jsonb,
      has_dormitory BOOLEAN DEFAULT false,
      description TEXT,
      website TEXT,
      rating NUMERIC,
      language_requirements JSONB DEFAULT '{}'::jsonb,
      accepts_hsk BOOLEAN DEFAULT false,
      min_hsk_level TEXT,
      min_hsk_score NUMERIC,
      accepts_ielts BOOLEAN DEFAULT false,
      min_ielts_score NUMERIC,
      requires_csca BOOLEAN DEFAULT false,
      image_url TEXT,
      gallery_images JSONB DEFAULT '[]'::jsonb,
      dormitory_images JSONB DEFAULT '[]'::jsonb,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      first_name TEXT,
      last_name TEXT,
      city TEXT,
      specialty TEXT,
      study_format TEXT,
      study_level TEXT,
      exam_score NUMERIC,
      preferences TEXT,
      has_hsk BOOLEAN DEFAULT false,
      hsk_level TEXT,
      hsk_score NUMERIC,
      has_ielts BOOLEAN DEFAULT false,
      ielts_score NUMERIC,
      csca_status TEXT,
      recommended_university_id TEXT REFERENCES universities(id),
      recommendation_reason TEXT,
      recommendation_score NUMERIC,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function seedAdmin() {
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", ["admin@example.com"]);

  if (existing.rowCount) {
    return;
  }

  const passwordHash = await bcrypt.hash("admin123", 10);
  await pool.query(
    `
      INSERT INTO users (email, password_hash, role, first_name, last_name)
      VALUES ($1, $2, $3, $4, $5)
    `,
    ["admin@example.com", passwordHash, "admin", "Admin", "laihua"]
  );
}

async function seedUniversities() {
  const existing = await pool.query("SELECT COUNT(*)::int AS count FROM universities");

  if (existing.rows[0].count > 0) {
    return;
  }

  for (const university of universities) {
    await pool.query(
      `
        INSERT INTO universities (
          id,
          name,
          city,
          specialties,
          min_score,
          study_formats,
          study_levels,
          has_dormitory,
          description,
          website,
          rating,
          language_requirements,
          accepts_hsk,
          min_hsk_level,
          min_hsk_score,
          accepts_ielts,
          min_ielts_score,
          requires_csca,
          image_url,
          gallery_images,
          dormitory_images
        )
        VALUES (
          $1, $2, $3, $4::jsonb, $5, $6::jsonb, $7::jsonb, $8, $9, $10, $11,
          $12::jsonb, $13, $14, $15, $16, $17, $18, $19, $20::jsonb, $21::jsonb
        )
      `,
      [
        university.id,
        university.name,
        university.city,
        JSON.stringify(university.specialties || []),
        university.minScore,
        JSON.stringify(university.formats || []),
        JSON.stringify(university.levels || []),
        university.hasDormitory,
        university.description,
        university.website,
        university.rating,
        JSON.stringify({ text: university.languageRequirements }),
        university.acceptsHSK,
        university.minHskLevel ? `HSK ${university.minHskLevel}` : null,
        university.minHskScore || null,
        university.acceptsIELTS,
        university.minIeltsScore || null,
        university.requiresCSCA,
        university.imageUrl,
        JSON.stringify(university.galleryImages || []),
        JSON.stringify(university.dormitoryImages || [])
      ]
    );
  }
}

async function initDb() {
  if (!isPostgresEnabled()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL is required in production.");
    }

    initializeStore();
    console.warn("DATABASE_URL is not set. Using JSON storage fallback for local development.");
    return;
  }

  await createTables();
  await seedAdmin();
  await seedUniversities();
}

module.exports = {
  initDb
};
