const jwt = require("jsonwebtoken");
const { readStore } = require("../utils/fileStore");
const { getJwtSecret } = require("../utils/config");

function authRequired(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Требуется авторизация" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const store = readStore();
    const user = store.users.find((item) => item.id === payload.id);

    if (!user) {
      return res.status(401).json({ message: "Пользователь не найден" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Недействительный токен" });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Недостаточно прав" });
    }

    next();
  };
}

module.exports = {
  authRequired,
  requireRole
};
