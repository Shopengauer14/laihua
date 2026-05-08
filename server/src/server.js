const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");

const authRoutes = require("./routes/authRoutes");
const meRoutes = require("./routes/meRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const universityRoutes = require("./routes/universityRoutes");
const { initDb } = require("./db/initDb");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";
const CLIENT_URL = process.env.CLIENT_URL || (isProduction ? "" : "http://localhost:5173");

if (isProduction && !process.env.JWT_SECRET) {
  console.error("JWT_SECRET is required in production.");
  process.exit(1);
}

if (isProduction && !CLIENT_URL) {
  console.error("CLIENT_URL is required in production.");
  process.exit(1);
}

if (isProduction && !process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required in production.");
  process.exit(1);
}

const allowedOrigins = [CLIENT_URL];
if (!isProduction) {
  allowedOrigins.push("http://localhost:5173", "http://127.0.0.1:5173");
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS origin is not allowed"));
    },
    credentials: true
  })
);
app.use(express.json());
app.use(morgan(isProduction ? "combined" : "dev"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/me", meRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/universities", universityRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не найден" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Внутренняя ошибка сервера" });
});

async function startServer() {
  await initDb();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
