const { findStudentByUserId } = require("../repositories/studentRepository");
const { publicUser } = require("./authController");

async function getMe(req, res) {
  const student = await findStudentByUserId(req.user.id);
  res.json(publicUser(req.user, student));
}

module.exports = {
  getMe
};
