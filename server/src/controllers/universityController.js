const universities = require("../data/universities");
const { sanitizeUniversityForPublicView } = require("../utils/publicUniversity");

function getUniversities(req, res) {
  res.json(universities.map(sanitizeUniversityForPublicView));
}

function getUniversityById(req, res) {
  const university = universities.find((item) => item.id === req.params.id);

  if (!university) {
    return res.status(404).json({ message: "Университет не найден" });
  }

  res.json(sanitizeUniversityForPublicView(university));
}

module.exports = {
  getUniversities,
  getUniversityById
};
