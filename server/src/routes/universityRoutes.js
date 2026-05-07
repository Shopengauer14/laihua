const router = require("express").Router();
const { getUniversities, getUniversityById } = require("../controllers/universityController");
const { authRequired } = require("../middleware/authMiddleware");

router.get("/", authRequired, getUniversities);
router.get("/:id", authRequired, getUniversityById);

module.exports = router;
