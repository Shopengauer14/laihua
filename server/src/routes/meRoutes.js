const router = require("express").Router();
const { getMe } = require("../controllers/meController");
const { authRequired } = require("../middleware/authMiddleware");

router.get("/", authRequired, getMe);

module.exports = router;
