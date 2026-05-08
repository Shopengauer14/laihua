const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createUser, findUserByEmail } = require("../repositories/userRepository");
const { createStudentProfile, findStudentByUserId, updateRecommendation } = require("../repositories/studentRepository");
const { getUniversitiesForRecommendation } = require("../repositories/universityRepository");
const { buildRecommendation } = require("../utils/recommendation");
const { getJwtSecret } = require("../utils/config");

function publicUser(user, student) {
  const { passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    firstName: student?.firstName || safeUser.firstName || "",
    lastName: student?.lastName || safeUser.lastName || "",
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

function buildStudentPayload(body) {
  return {
    firstName: body.firstName.trim(),
    lastName: body.lastName.trim(),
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
    cscaStatus: body.cscaStatus || "не требуется"
  };
}

async function register(req, res) {
  if (!validateRegistration(req.body)) {
    return res.status(400).json({ message: "Заполните обязательные поля" });
  }

  const email = String(req.body.email).trim().toLowerCase();
  const exists = await findUserByEmail(email);

  if (exists) {
    return res.status(409).json({ message: "Пользователь с таким email уже существует" });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser({
    role: "student",
    firstName: req.body.firstName.trim(),
    lastName: req.body.lastName.trim(),
    email,
    passwordHash
  });

  const studentPayload = buildStudentPayload(req.body);
  let student = await createStudentProfile(user.id, studentPayload);

  const universities = await getUniversitiesForRecommendation();
  const recommendation = buildRecommendation(student, universities);
  student = await updateRecommendation(user.id, recommendation);

  res.status(201).json({
    token: signToken(user),
    user: publicUser(user, student)
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Введите email и пароль" });
  }

  const user = await findUserByEmail(String(email).trim().toLowerCase());

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Неверный email или пароль" });
  }

  const student = await findStudentByUserId(user.id);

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
