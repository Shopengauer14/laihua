const universities = require("../data/universities");
const { pool, isPostgresEnabled } = require("../db/pool");
const { mapUniversityRow } = require("./mappers");

async function getAllUniversities() {
  if (!isPostgresEnabled()) {
    return universities;
  }

  const result = await pool.query("SELECT * FROM universities ORDER BY rating DESC, name ASC");
  return result.rows.map(mapUniversityRow);
}

async function getUniversityById(id) {
  if (!isPostgresEnabled()) {
    return universities.find((university) => university.id === id) || null;
  }

  const result = await pool.query("SELECT * FROM universities WHERE id = $1", [id]);
  return mapUniversityRow(result.rows[0]);
}

async function getUniversitiesForRecommendation() {
  return getAllUniversities();
}

module.exports = {
  getAllUniversities,
  getUniversityById,
  getUniversitiesForRecommendation
};
