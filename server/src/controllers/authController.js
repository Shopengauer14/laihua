const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { readStore, writeStore } = require("../utils/fileStore");
const { buildRecommendation } = require("../utils/recommendation");
const { getJwtSecret } = require("../utils/config");

function publicUser(user, student) {
  const { passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    student: student || null
  };
}

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

function validateRegistration(body) {
  const required = [
    "firstName",
    "lastName",
    "email",
    "password",
    "city",
    "specialty",
    "studyFormat",
    "studyLevel",
    "examScore",
    "hasHsk",
    "hasIelts",
    "cscaStatus"
  ];

  return required.every((field) => body[field] !== undefined && String(body[field]).trim() !== "");
}

function buildStudentPayload(body, userId, createdAt) {
  return {
    id: `student-${Date.now()}`,
    userId,
    city: body.city.trim(),
    specialty: body.specialty.trim(),
    studyFormat: body.studyFormat,
    studyLevel: body.studyLevel,
    examScore: Number(body.examScore),
    preferences: body.preferences || "",
    hasHsk: body.hasHsk || "нет",
    hskLevel: body.hasHsk === "да" ? body.hskLevel || "" : "",
    hskScore: body.hasHsk === "да" ? Number(body.hskScore || 0) : 0,
    hasIelts: body.hasIelts || "нет",
    ieltsScore: body.hasIelts === "да" ? Number(body.ieltsScore || 0) : 0,
    cscaStatus: body.cscaStatus || "не требуется",
    createdAt,
    updatedAt: createdAt
  };
}

function register(req, res) {
  if (!validateRegistration(req.body)) {
    return res.status(400).json({ message: "Заполните обязательные поля" });
  }

  const store = readStore();
  const email = String(req.body.email).trim().toLowerCase();
  const exists = store.users.some((user) => user.email === email);

  if (exists) {
    return res.status(409).json({ message: "Пользователь с таким email уже существует" });
  }

  const userId = `user-${Date.now()}`;
  const createdAt = new Date().toISOString();

  const user = {
    id: userId,
    role: "student",
    firstName: req.body.firstName.trim(),
    lastName: req.body.lastName.trim(),
    email,
    passwordHash: bcrypt.hashSync(req.body.password, 10),
    createdAt
  };

  const student = buildStudentPayload(req.body, userId, createdAt);
  student.recommendation = buildRecommendation(student);

  store.users.push(user);
  store.students.push(student);
  writeStore(store);

  res.status(201).json({
    token: signToken(user),
    user: publicUser(user, student)
  });
}

function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Введите email и пароль" });
  }

  const store = readStore();
  const user = store.users.find((item) => item.email === String(email).trim().toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ message: "Неверный email или пароль" });
  }

  const student = store.students.find((item) => item.userId === user.id);

  res.json({
    token: signToken(user),
    user: publicUser(user, student)
  });
}

module.exports = {
  register,
  login,
  publicUser
};
