const router = require("express").Router();
const { updateProfile, getRecommendation } = require("../controllers/studentController");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

router.put("/profile", authRequired, requireRole("student"), updateProfile);
router.get("/recommendation", authRequired, requireRole("student"), getRecommendation);

module.exports = router;
