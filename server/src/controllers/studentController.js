const { findStudentByUserId, updateRecommendation, updateStudentProfile } = require("../repositories/studentRepository");
const { getUniversitiesForRecommendation } = require("../repositories/universityRepository");
const { buildRecommendation } = require("../utils/recommendation");

function buildProfilePayload(body, currentStudent) {
  const hasHsk = body.hasHsk ?? currentStudent.hasHsk;
  const hasIelts = body.hasIelts ?? currentStudent.hasIelts;

  return {
    firstName: body.firstName?.trim() || currentStudent.firstName,
    lastName: body.lastName?.trim() || currentStudent.lastName,
    city: body.city ?? currentStudent.city,
    specialty: body.specialty ?? currentStudent.specialty,
    studyFormat: body.studyFormat ?? currentStudent.studyFormat,
    studyLevel: body.studyLevel ?? currentStudent.studyLevel,
    examScore: body.examScore !== undefined ? Number(body.examScore) : currentStudent.examScore,
    preferences: body.preferences ?? currentStudent.preferences,
    hasHsk,
    hskLevel: hasHsk === "да" ? body.hskLevel || currentStudent.hskLevel : "",
    hskScore: hasHsk === "да" ? Number(body.hskScore ?? currentStudent.hskScore ?? 0) : 0,
    hasIelts,
    ieltsScore: hasIelts === "да" ? Number(body.ieltsScore ?? currentStudent.ieltsScore ?? 0) : 0,
    cscaStatus: body.cscaStatus ?? currentStudent.cscaStatus
  };
}

async function updateProfile(req, res) {
  const currentStudent = await findStudentByUserId(req.user.id);

  if (!currentStudent) {
    return res.status(404).json({ message: "Профиль студента не найден" });
  }

  const profilePayload = buildProfilePayload(req.body, currentStudent);
  let student = await updateStudentProfile(req.user.id, profilePayload);

  const universities = await getUniversitiesForRecommendation();
  const recommendation = buildRecommendation(student, universities);
  student = await updateRecommendation(req.user.id, recommendation);

  res.json({
    student,
    user: {
      ...req.user,
      firstName: student.firstName,
      lastName: student.lastName
    }
  });
}

async function getRecommendation(req, res) {
  let student = await findStudentByUserId(req.user.id);

  if (!student) {
    return res.status(404).json({ message: "Профиль студента не найден" });
  }

  if (!student.recommendation) {
    const universities = await getUniversitiesForRecommendation();
    const recommendation = buildRecommendation(student, universities);
    student = await updateRecommendation(req.user.id, recommendation);
  }

  res.json(student.recommendation);
}

module.exports = {
  updateProfile,
  getRecommendation
};
