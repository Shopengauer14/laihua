function toYesNo(value) {
  return value ? "да" : "нет";
}

function fromYesNo(value) {
  return String(value || "").trim().toLowerCase() === "да";
}

function mapUniversityRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    city: row.city,
    specialties: row.specialties || [],
    minScore: Number(row.min_score || 0),
    formats: row.study_formats || [],
    levels: row.study_levels || [],
    hasDormitory: Boolean(row.has_dormitory),
    description: row.description,
    website: row.website,
    rating: Number(row.rating || 0),
    languageRequirements: typeof row.language_requirements === "object"
      ? row.language_requirements?.text || ""
      : row.language_requirements,
    acceptsHSK: Boolean(row.accepts_hsk),
    minHskLevel: parseHskLevel(row.min_hsk_level),
    minHskScore: Number(row.min_hsk_score || 0),
    acceptsIELTS: Boolean(row.accepts_ielts),
    minIeltsScore: row.min_ielts_score === null ? null : Number(row.min_ielts_score),
    requiresCSCA: Boolean(row.requires_csca),
    imageUrl: row.image_url,
    galleryImages: row.gallery_images || [],
    dormitoryImages: row.dormitory_images || [],
    createdAt: row.created_at
  };
}

function parseHskLevel(value) {
  const match = String(value || "").match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

function mapUserRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    firstName: row.first_name || "",
    lastName: row.last_name || "",
    createdAt: row.created_at
  };
}

function mapStudentRow(row) {
  if (!row) {
    return null;
  }

  const student = {
    id: row.id,
    userId: row.user_id,
    firstName: row.first_name || "",
    lastName: row.last_name || "",
    city: row.city || "",
    specialty: row.specialty || "",
    studyFormat: row.study_format || "",
    studyLevel: row.study_level || "",
    examScore: Number(row.exam_score || 0),
    preferences: row.preferences || "",
    hasHsk: toYesNo(row.has_hsk),
    hskLevel: row.hsk_level || "",
    hskScore: Number(row.hsk_score || 0),
    hasIelts: toYesNo(row.has_ielts),
    ieltsScore: Number(row.ielts_score || 0),
    cscaStatus: row.csca_status || "не требуется",
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  if (row.university_id) {
    student.recommendation = {
      university: mapUniversityRow({
        id: row.university_id,
        name: row.university_name,
        city: row.university_city,
        specialties: row.university_specialties,
        min_score: row.university_min_score,
        study_formats: row.university_study_formats,
        study_levels: row.university_study_levels,
        has_dormitory: row.university_has_dormitory,
        description: row.university_description,
        website: row.university_website,
        rating: row.university_rating,
        language_requirements: row.university_language_requirements,
        accepts_hsk: row.university_accepts_hsk,
        min_hsk_level: row.university_min_hsk_level,
        min_hsk_score: row.university_min_hsk_score,
        accepts_ielts: row.university_accepts_ielts,
        min_ielts_score: row.university_min_ielts_score,
        requires_csca: row.university_requires_csca,
        image_url: row.university_image_url,
        gallery_images: row.university_gallery_images,
        dormitory_images: row.university_dormitory_images,
        created_at: row.university_created_at
      }),
      score: Number(row.recommendation_score || 0),
      reason: row.recommendation_reason || ""
    };
  }

  return student;
}

module.exports = {
  fromYesNo,
  mapStudentRow,
  mapUniversityRow,
  mapUserRow
};
