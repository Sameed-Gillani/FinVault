/* ============================================================
   utils/recommendationEngine.js
   
   This is the brain of the platform. It takes the user's
   financial profile and computes which products are suitable.
   
   NOT hardcoded — changing the profile changes the results.
   ============================================================ */

/**
 * Maps user risk tolerance to which product risk levels are ALLOWED.
 * 
 * Conservative → only low risk (capital preservation matters most)
 * Moderate → low + medium (some growth, limited volatility)
 * Aggressive → all three (accepts high volatility for max returns)
 */
const RISK_TOLERANCE_MAP = {
  conservative: ['low'],
  moderate:     ['low', 'medium'],
  aggressive:   ['low', 'medium', 'high'],
};

/**
 * Maps investment horizon to allowed product time horizons.
 * 
 * Short-term users should NOT be shown long-term locked products.
 * Long-term users can consider anything.
 */
const HORIZON_MAP = {
  short:  ['short'],
  medium: ['short', 'medium'],
  long:   ['short', 'medium', 'long'],
};

/**
 * Maps liquidity preference to which product liquidity levels are ALLOWED.
 * 
 * "Need quick access" → only easy-to-access products
 * "Can lock funds" → all liquidity types acceptable
 */
const LIQUIDITY_MAP = {
  easy:     ['easy'],
  moderate: ['easy', 'moderate'],
  locked:   ['easy', 'moderate', 'locked'],
};

/**
 * Maps investment goal to preferred categories.
 * Used for scoring — doesn't hard-exclude, just boosts relevance.
 */
const GOAL_CATEGORY_PREFERENCE = {
  'wealth-building': ['investment', 'crypto'],
  'retirement':      ['savings', 'insurance', 'investment'],
  'emergency-fund':  ['savings'],
  'specific-purchase': ['savings', 'investment'],
};

/**
 * Main recommendation function.
 * 
 * Takes ALL products and the user's saved profile,
 * returns a filtered + sorted list of suitable products.
 * 
 * @param {Array} products - Full list of financial products
 * @param {Object} profile - User's financial profile
 * @returns {Array} Sorted list of recommended products
 */
export function getRecommendations(products, profile) {
  // If profile is incomplete, return empty — no guessing
  if (!profile || !profile.riskTolerance) return [];

  // Step 1: Determine allowed values for each dimension
  const allowedRisk      = RISK_TOLERANCE_MAP[profile.riskTolerance] || ['low'];
  const allowedHorizon   = HORIZON_MAP[profile.investmentHorizon]    || ['short'];
  const allowedLiquidity = LIQUIDITY_MAP[profile.liquidityPreference] || ['easy'];

  // Step 2: Filter by budget — user can only invest in what they can afford
  const affordable = products.filter(
    (p) => p.minInvestment <= profile.monthlyCapacity
  );

  // Step 3: Apply all profile filters (AND logic — must pass ALL)
  const suitable = affordable.filter(
    (p) =>
      allowedRisk.includes(p.riskLevel) &&
      allowedHorizon.includes(p.timeHorizon) &&
      allowedLiquidity.includes(p.liquidity)
  );

  // Step 4: Score each product for relevance to investment goal
  const scored = suitable.map((p) => ({
    ...p,
    _score: computeRelevanceScore(p, profile),
  }));

  // Step 5: Sort by user type:
  // Conservative → highest return first (maximize within safe products)
  // Aggressive → highest return overall
  // Moderate → balanced: sort by score, then return
  if (profile.riskTolerance === 'conservative') {
    scored.sort((a, b) => b.expectedReturn - a.expectedReturn);
  } else if (profile.riskTolerance === 'aggressive') {
    scored.sort((a, b) => b.expectedReturn - a.expectedReturn);
  } else {
    // Moderate: sort by score descending, tie-break by expected return
    scored.sort((a, b) => b._score - a._score || b.expectedReturn - a.expectedReturn);
  }

  return scored;
}

/**
 * Computes a relevance score for a product given the user's goal.
 * Higher = more relevant.
 * 
 * Base score: 10
 * +5 if product category matches investment goal
 * +3 if liquidity perfectly matches preference
 * +2 if time horizon exactly matches
 */
function computeRelevanceScore(product, profile) {
  let score = 10;

  // Goal-category boost
  const preferredCategories = GOAL_CATEGORY_PREFERENCE[profile.investmentGoal] || [];
  if (preferredCategories.includes(product.category)) {
    score += 5;
  }

  // Exact liquidity match bonus
  if (product.liquidity === profile.liquidityPreference) {
    score += 3;
  }

  // Exact time horizon match bonus
  if (product.timeHorizon === profile.investmentHorizon) {
    score += 2;
  }

  return score;
}

/**
 * Checks if the user's profile object has all required fields filled in.
 * Used to guard the /recommendations route.
 */
export function isProfileComplete(profile) {
  if (!profile) return false;
  return (
    profile.riskTolerance &&
    profile.investmentHorizon &&
    profile.monthlyCapacity > 0 &&
    profile.liquidityPreference &&
    profile.investmentGoal
  );
}
