const { readStore } = require("../utils/fileStore");
const { publicUser } = require("./authController");

function getMe(req, res) {
  const store = readStore();
  const student = store.students.find((item) => item.userId === req.user.id);

  res.json(publicUser(req.user, student));
}

module.exports = {
  getMe
};
