const calculateWorkspaceMatch = (workspace, preferences) => {
  let score = 0;
  let totalWeight = 0;

  // -----------------------------------------
  // 1. LOCATION MATCH - 20%
  // -----------------------------------------
  if (preferences.city) {
    totalWeight += 20;

    if (
      workspace.location?.city?.toLowerCase() ===
      preferences.city.toLowerCase()
    ) {
      score += 20;
    }
  }

  // -----------------------------------------
  // 2. TEAM SIZE / CAPACITY - 20%
  // -----------------------------------------
  if (preferences.teamSize) {
    totalWeight += 20;

    if (workspace.capacity >= Number(preferences.teamSize)) {
      score += 20;
    } else if (workspace.capacity >= Number(preferences.teamSize) * 0.75) {
      score += 10;
    }
  }

  // -----------------------------------------
  // 3. BUDGET - 20%
  // -----------------------------------------
  if (preferences.maxBudget) {
    totalWeight += 20;

    const workspacePrice = workspace.pricing?.monthly || 0;
    const budget = Number(preferences.maxBudget);

    if (workspacePrice <= budget) {
      score += 20;
    } else if (workspacePrice <= budget * 1.1) {
      score += 10;
    }
  }

  // -----------------------------------------
  // 4. AREA - 15%
  // -----------------------------------------
  if (preferences.minArea) {
    totalWeight += 15;

    if (workspace.area >= Number(preferences.minArea)) {
      score += 15;
    } else if (workspace.area >= Number(preferences.minArea) * 0.8) {
      score += 7;
    }
  }

  // -----------------------------------------
  // 5. WORKSPACE TYPE - 10%
  // -----------------------------------------
  if (preferences.workspaceType) {
    totalWeight += 10;

    if (workspace.workspaceType === preferences.workspaceType) {
      score += 10;
    }
  }

  // -----------------------------------------
  // 6. AMENITIES - 15%
  // -----------------------------------------
  if (
    preferences.amenities &&
    Array.isArray(preferences.amenities) &&
    preferences.amenities.length > 0
  ) {
    totalWeight += 15;

    const workspaceAmenities = workspace.amenities || [];

    const matchedAmenities = preferences.amenities.filter((amenity) =>
      workspaceAmenities.some(
        (workspaceAmenity) =>
          workspaceAmenity.toLowerCase() === amenity.toLowerCase()
      )
    );

    const amenityScore =
      (matchedAmenities.length / preferences.amenities.length) * 15;

    score += amenityScore;
  }

  // -----------------------------------------
  // FINAL SCORE
  // -----------------------------------------
  if (totalWeight === 0) {
    return 0;
  }

  return Math.round((score / totalWeight) * 100);
};

module.exports = calculateWorkspaceMatch;