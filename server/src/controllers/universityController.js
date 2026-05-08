const { getAllUniversities, getUniversityById } = require("../repositories/universityRepository");
const { sanitizeUniversityForPublicView } = require("../utils/publicUniversity");

async function getUniversities(req, res) {
  const universities = await getAllUniversities();
  res.json(universities.map(sanitizeUniversityForPublicView));
}

async function getUniversityByIdController(req, res) {
  const university = await getUniversityById(req.params.id);

  if (!university) {
    return res.status(404).json({ message: "Университет не найден" });
  }

  res.json(sanitizeUniversityForPublicView(university));
}

module.exports = {
  getUniversities,
  getUniversityById: getUniversityByIdController
};
