const router = require("express").Router();
const { getStudents, getStudentById } = require("../controllers/adminController");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

router.get("/students", authRequired, requireRole("admin"), getStudents);
router.get("/students/:id", authRequired, requireRole("admin"), getStudentById);

module.exports = router;
