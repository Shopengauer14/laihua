const { getAllStudentsForAdmin, getStudentDetailsForAdmin } = require("../repositories/studentRepository");

function makeStudentRow(user, student) {
  const recommendation = student.recommendation;

  return {
    id: student.id,
    userId: user.id,
    firstName: student.firstName,
    lastName: student.lastName,
    email: user.email,
    city: student.city,
    specialty: student.specialty,
    studyFormat: student.studyFormat,
    studyLevel: student.studyLevel,
    examScore: student.examScore,
    preferences: student.preferences,
    hasHsk: student.hasHsk || "нет",
    hskLevel: student.hskLevel || "",
    hskScore: student.hskScore || 0,
    hasIelts: student.hasIelts || "нет",
    ieltsScore: student.ieltsScore || 0,
    cscaStatus: student.cscaStatus || "не требуется",
    createdAt: student.createdAt,
    updatedAt: student.updatedAt,
    recommendedUniversity: recommendation?.university?.name || "Нет рекомендации",
    recommendation
  };
}

async function getStudents(req, res) {
  const rows = await getAllStudentsForAdmin();
  const query = String(req.query.search || "").trim().toLowerCase();
  const city = String(req.query.city || "").trim().toLowerCase();
  const specialty = String(req.query.specialty || "").trim().toLowerCase();

  const filteredRows = rows
    .map(({ user, student }) => makeStudentRow(user, student))
    .filter((row) => {
      const haystack = [
        row.firstName,
        row.lastName,
        row.email,
        row.city,
        row.specialty,
        row.recommendedUniversity,
        row.hasHsk,
        row.hskLevel,
        row.hasIelts,
        row.cscaStatus
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = query ? haystack.includes(query) : true;
      const matchesCity = city ? row.city.toLowerCase() === city : true;
      const matchesSpecialty = specialty ? row.specialty.toLowerCase() === specialty : true;

      return matchesSearch && matchesCity && matchesSpecialty;
    });

  res.json(filteredRows);
}

async function getStudentById(req, res) {
  const row = await getStudentDetailsForAdmin(req.params.id);

  if (!row) {
    return res.status(404).json({ message: "Студент не найден" });
  }

  res.json(makeStudentRow(row.user, row.student));
}

module.exports = {
  getStudents,
  getStudentById
};
