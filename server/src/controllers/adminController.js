const { readStore } = require("../utils/fileStore");

function makeStudentRow(user, student) {
  const recommendation = student.recommendation;

  return {
    id: student.id,
    userId: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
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

function getStudents(req, res) {
  const store = readStore();
  const query = String(req.query.search || "").trim().toLowerCase();
  const city = String(req.query.city || "").trim().toLowerCase();
  const specialty = String(req.query.specialty || "").trim().toLowerCase();

  const rows = store.students
    .map((student) => {
      const user = store.users.find((item) => item.id === student.userId);
      return user ? makeStudentRow(user, student) : null;
    })
    .filter(Boolean)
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

  res.json(rows);
}

function getStudentById(req, res) {
  const store = readStore();
  const student = store.students.find((item) => item.id === req.params.id);

  if (!student) {
    return res.status(404).json({ message: "Студент не найден" });
  }

  const user = store.users.find((item) => item.id === student.userId);
  res.json(makeStudentRow(user, student));
}

module.exports = {
  getStudents,
  getStudentById
};
