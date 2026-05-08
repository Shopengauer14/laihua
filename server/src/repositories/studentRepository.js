const { randomUUID } = require("crypto");
const { pool, isPostgresEnabled } = require("../db/pool");
const { readStore, writeStore } = require("../utils/fileStore");
const { fromYesNo, mapStudentRow } = require("./mappers");

const universitySelect = `
  u.id AS university_id,
  u.name AS university_name,
  u.city AS university_city,
  u.specialties AS university_specialties,
  u.min_score AS university_min_score,
  u.study_formats AS university_study_formats,
  u.study_levels AS university_study_levels,
  u.has_dormitory AS university_has_dormitory,
  u.description AS university_description,
  u.website AS university_website,
  u.rating AS university_rating,
  u.language_requirements AS university_language_requirements,
  u.accepts_hsk AS university_accepts_hsk,
  u.min_hsk_level AS university_min_hsk_level,
  u.min_hsk_score AS university_min_hsk_score,
  u.accepts_ielts AS university_accepts_ielts,
  u.min_ielts_score AS university_min_ielts_score,
  u.requires_csca AS university_requires_csca,
  u.image_url AS university_image_url,
  u.gallery_images AS university_gallery_images,
  u.dormitory_images AS university_dormitory_images,
  u.created_at AS university_created_at
`;

function applyJsonRecommendation(student, recommendation) {
  student.recommendation = recommendation;
  return student;
}

async function createStudentProfile(userId, payload) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    const student = {
      id: `student-${Date.now()}`,
      userId,
      ...payload,
      examScore: Number(payload.examScore || 0),
      hskScore: Number(payload.hskScore || 0),
      ieltsScore: Number(payload.ieltsScore || 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    store.students.push(student);
    writeStore(store);
    return student;
  }

  const result = await pool.query(
    `
      INSERT INTO students (
        id,
        user_id,
        first_name,
        last_name,
        city,
        specialty,
        study_format,
        study_level,
        exam_score,
        preferences,
        has_hsk,
        hsk_level,
        hsk_score,
        has_ielts,
        ielts_score,
        csca_status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `,
    [
      randomUUID(),
      userId,
      payload.firstName,
      payload.lastName,
      payload.city,
      payload.specialty,
      payload.studyFormat,
      payload.studyLevel,
      Number(payload.examScore || 0),
      payload.preferences || "",
      fromYesNo(payload.hasHsk),
      payload.hasHsk === "да" ? payload.hskLevel || "" : "",
      payload.hasHsk === "да" ? Number(payload.hskScore || 0) : 0,
      fromYesNo(payload.hasIelts),
      payload.hasIelts === "да" ? Number(payload.ieltsScore || 0) : 0,
      payload.cscaStatus || "не требуется"
    ]
  );

  return mapStudentRow(result.rows[0]);
}

async function findStudentByUserId(userId) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    return store.students.find((student) => student.userId === userId) || null;
  }

  const result = await pool.query(
    `
      SELECT s.*, ${universitySelect}
      FROM students s
      LEFT JOIN universities u ON u.id = s.recommended_university_id
      WHERE s.user_id = $1
    `,
    [userId]
  );

  return mapStudentRow(result.rows[0]);
}

async function updateStudentProfile(userId, payload) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    const student = store.students.find((item) => item.userId === userId);
    if (!student) {
      return null;
    }

    Object.assign(student, {
      ...payload,
      examScore: Number(payload.examScore || 0),
      hskScore: payload.hasHsk === "да" ? Number(payload.hskScore || 0) : 0,
      hskLevel: payload.hasHsk === "да" ? payload.hskLevel || "" : "",
      ieltsScore: payload.hasIelts === "да" ? Number(payload.ieltsScore || 0) : 0,
      updatedAt: new Date().toISOString()
    });
    writeStore(store);
    return student;
  }

  const result = await pool.query(
    `
      UPDATE students
      SET
        first_name = $2,
        last_name = $3,
        city = $4,
        specialty = $5,
        study_format = $6,
        study_level = $7,
        exam_score = $8,
        preferences = $9,
        has_hsk = $10,
        hsk_level = $11,
        hsk_score = $12,
        has_ielts = $13,
        ielts_score = $14,
        csca_status = $15,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
      RETURNING *
    `,
    [
      userId,
      payload.firstName,
      payload.lastName,
      payload.city,
      payload.specialty,
      payload.studyFormat,
      payload.studyLevel,
      Number(payload.examScore || 0),
      payload.preferences || "",
      fromYesNo(payload.hasHsk),
      payload.hasHsk === "да" ? payload.hskLevel || "" : "",
      payload.hasHsk === "да" ? Number(payload.hskScore || 0) : 0,
      fromYesNo(payload.hasIelts),
      payload.hasIelts === "да" ? Number(payload.ieltsScore || 0) : 0,
      payload.cscaStatus || "не требуется"
    ]
  );

  return mapStudentRow(result.rows[0]);
}

async function updateRecommendation(userId, recommendation) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    const student = store.students.find((item) => item.userId === userId);
    if (!student) {
      return null;
    }
    applyJsonRecommendation(student, recommendation);
    writeStore(store);
    return student;
  }

  await pool.query(
    `
      UPDATE students
      SET
        recommended_university_id = $2,
        recommendation_reason = $3,
        recommendation_score = $4,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
    `,
    [userId, recommendation.university.id, recommendation.reason, recommendation.score]
  );

  return findStudentByUserId(userId);
}

async function getAllStudentsForAdmin() {
  if (!isPostgresEnabled()) {
    const store = readStore();
    return store.students
      .map((student) => {
        const user = store.users.find((item) => item.id === student.userId);
        return user ? { user, student } : null;
      })
      .filter(Boolean);
  }

  const result = await pool.query(
    `
      SELECT
        s.*,
        usr.email,
        usr.role,
        ${universitySelect}
      FROM students s
      JOIN users usr ON usr.id = s.user_id
      LEFT JOIN universities u ON u.id = s.recommended_university_id
      ORDER BY s.created_at DESC
    `
  );

  return result.rows.map((row) => ({
    user: {
      id: row.user_id,
      email: row.email,
      role: row.role
    },
    student: mapStudentRow(row)
  }));
}

async function getStudentDetailsForAdmin(studentId) {
  if (!isPostgresEnabled()) {
    const store = readStore();
    const student = store.students.find((item) => item.id === studentId);
    if (!student) {
      return null;
    }
    const user = store.users.find((item) => item.id === student.userId);
    return user ? { user, student } : null;
  }

  const result = await pool.query(
    `
      SELECT
        s.*,
        usr.email,
        usr.role,
        ${universitySelect}
      FROM students s
      JOIN users usr ON usr.id = s.user_id
      LEFT JOIN universities u ON u.id = s.recommended_university_id
      WHERE s.id = $1
    `,
    [studentId]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    user: {
      id: row.user_id,
      email: row.email,
      role: row.role
    },
    student: mapStudentRow(row)
  };
}

module.exports = {
  createStudentProfile,
  findStudentByUserId,
  getAllStudentsForAdmin,
  getStudentDetailsForAdmin,
  updateRecommendation,
  updateStudentProfile
};
