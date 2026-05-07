function sanitizeUniversityForPublicView(university) {
  const {
    minScore,
    languageRequirements,
    acceptsHSK,
    acceptsIELTS,
    minHskLevel,
    minHskScore,
    minIeltsScore,
    requiresCSCA,
    ...publicUniversity
  } = university;

  return publicUniversity;
}

module.exports = {
  sanitizeUniversityForPublicView
};
