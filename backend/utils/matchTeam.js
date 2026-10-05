const normalize = (value) => String(value || "").trim().toLocaleLowerCase();

const calculateTeamMatch = (left = {}, right = {}) => {
  const scores = [];
  const leftCity = normalize(left.city);
  const rightCity = normalize(right.city);
  if (leftCity && rightCity) scores.push(leftCity === rightCity ? 100 : 0);

  const leftSize = Number(left.teamSize);
  const rightSize = Number(right.teamSize);
  if (Number.isFinite(leftSize) && leftSize > 0 && Number.isFinite(rightSize) && rightSize > 0) {
    const sizeSimilarity = Math.max(0, 100 - (Math.abs(leftSize - rightSize) / Math.max(leftSize, rightSize)) * 100);
    scores.push(sizeSimilarity);
  }

  const leftStyles = new Set((Array.isArray(left.workStyles) ? left.workStyles : []).map(normalize).filter(Boolean));
  const rightStyles = new Set((Array.isArray(right.workStyles) ? right.workStyles : []).map(normalize).filter(Boolean));
  if (leftStyles.size && rightStyles.size) {
    const intersection = [...leftStyles].filter((style) => rightStyles.has(style)).length;
    scores.push((2 * intersection / (leftStyles.size + rightStyles.size)) * 100);
  }

  return scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
};

module.exports = calculateTeamMatch;