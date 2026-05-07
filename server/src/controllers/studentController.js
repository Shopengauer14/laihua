const { readStore, writeStore } = require("../utils/fileStore");
const { buildRecommendation } = require("../utils/recommendation");

function getCurrentStudent(store, userId) {
  return store.students.find((student) => student.userId === userId);
}

function updateProfile(req, res) {
  const store = readStore();
  const student = getCurrentStudent(store, req.user.id);

  if (!student) {
    return res.status(404).json({ message: "Профиль студента не найден" });
  }

  const allowedFields = [
    "city",
    "specialty",
    "studyFormat",
    "studyLevel",
    "examScore",
    "preferences",
    "hasHsk",
    "hskLevel",
    "hskScore",
    "hasIelts",
    "ieltsScore",
    "cscaStatus"
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (["examScore", "hskScore", "ieltsScore"].includes(field)) {
        student[field] = Number(req.body[field] || 0);
      } else {
        student[field] = req.body[field];
      }
    }
  });

  if (student.hasHsk !== "да") {
    student.hskLevel = "";
    student.hskScore = 0;
  }

  if (student.hasIelts !== "да") {
    student.ieltsScore = 0;
  }

  if (req.body.firstName) {
    req.user.firstName = req.body.firstName.trim();
  }

  if (req.body.lastName) {
    req.user.lastName = req.body.lastName.trim();
  }

  student.updatedAt = new Date().toISOString();
  student.recommendation = buildRecommendation(student);

  const userIndex = store.users.findIndex((user) => user.id === req.user.id);
  if (userIndex !== -1) {
    store.users[userIndex] = req.user;
  }

  writeStore(store);

  res.json({ student, user: req.user });
}

function getRecommendation(req, res) {
  const store = readStore();
  const student = getCurrentStudent(store, req.user.id);

  if (!student) {
    return res.status(404).json({ message: "Профиль студента не найден" });
  }

  if (!student.recommendation) {
    student.recommendation = buildRecommendation(student);
    writeStore(store);
  }

  res.json(student.recommendation);
}

module.exports = {
  updateProfile,
  getRecommendation
};
