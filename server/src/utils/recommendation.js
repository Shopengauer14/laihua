function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function includesNormalized(list, value) {
  const needle = normalize(value);
  return (list || []).some((item) => normalize(item) === needle);
}

function parseHskLevel(value) {
  const match = String(value || "").match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

function hasYes(value) {
  return normalize(value) === "да";
}

function buildRecommendation(student, universities) {
  const wantsDormitory = normalize(student.preferences).includes("общежит");
  const hasHsk = hasYes(student.hasHsk);
  const hskLevel = parseHskLevel(student.hskLevel);
  const hskScore = Number(student.hskScore || 0);
  const hasIelts = hasYes(student.hasIelts);
  const ieltsScore = Number(student.ieltsScore || 0);
  const cscaPassed = normalize(student.cscaStatus) === "сдал";

  const ranked = universities
    .map((university) => {
      let score = 0;
      const reasons = [];
      const improvements = [];

      if (includesNormalized(university.specialties, student.specialty)) {
        score += 40;
        reasons.push("подходит по специальности");
      }

      if (normalize(university.city) === normalize(student.city)) {
        score += 15;
        reasons.push("находится в выбранном городе Китая");
      }

      if (includesNormalized(university.formats, student.studyFormat)) {
        score += 10;
        reasons.push("совпадает с форматом обучения");
      }

      if (includesNormalized(university.levels, student.studyLevel)) {
        score += 10;
        reasons.push("соответствует уровню обучения");
      }

      if (Number(student.examScore) >= Number(university.minScore || 0)) {
        score += 10;
        reasons.push("подходит по академическому баллу");
      }

      if (wantsDormitory && university.hasDormitory) {
        score += 10;
        reasons.push("предоставляет общежитие");
      }

      if (hasHsk && university.acceptsHSK) {
        score += 10;
        reasons.push("принимает HSK");

        if (hskLevel >= Number(university.minHskLevel || 0) && hskScore >= Number(university.minHskScore || 0)) {
          score += 15;
          reasons.push(`ваш HSK ${hskLevel} подходит требованиям`);
        } else {
          improvements.push(`подготовить HSK ${university.minHskLevel} от ${university.minHskScore} баллов`);
        }
      } else if (university.acceptsHSK) {
        improvements.push(`получить HSK ${university.minHskLevel}`);
      }

      if (hasIelts && university.acceptsIELTS) {
        score += 10;
        reasons.push("принимает IELTS");

        if (university.minIeltsScore && ieltsScore >= Number(university.minIeltsScore)) {
          score += 15;
          reasons.push(`ваш IELTS ${ieltsScore} подходит требованиям`);
        } else if (university.minIeltsScore) {
          improvements.push(`повысить IELTS до ${university.minIeltsScore}`);
        }
      } else if (university.acceptsIELTS && university.minIeltsScore) {
        improvements.push(`подготовить IELTS ${university.minIeltsScore}`);
      }

      if (university.requiresCSCA) {
        if (cscaPassed) {
          score += 15;
          reasons.push("CSCA сдан для программы, где он требуется");
        } else {
          improvements.push("сдать CSCA или уточнить требование по выбранной программе");
        }
      }

      return {
        university,
        score,
        reasons,
        improvements
      };
    })
    .sort((a, b) => b.score - a.score || Number(b.university.rating || 0) - Number(a.university.rating || 0));

  const best = ranked[0];
  const reasonPart = best.reasons.length
    ? `Этот университет рекомендован, потому что он ${best.reasons.join(", ")}.`
    : "Этот университет рекомендован как ближайший вариант из тестовой базы китайских вузов.";
  const improvementPart = best.improvements.length
    ? ` Для усиления заявки рекомендуется ${best.improvements.join(", ")}.`
    : "";

  return {
    university: best.university,
    score: best.score,
    reason: `${reasonPart}${improvementPart}`,
    improvements: best.improvements
  };
}

module.exports = {
  buildRecommendation
};
