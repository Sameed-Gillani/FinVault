/* ============================================================
   utils/portfolioCalculations.js
   
   All the math that runs the portfolio system.
   These functions are pure (no side effects) — easy to test
   and explain in viva.
   ============================================================ */

/**
 * Calculates the total amount invested across all portfolio items.
 * 
 * Formula: sum of all item.allocatedAmount
 * 
 * @param {Array} items - Portfolio items (each has allocatedAmount)
 * @returns {number} Total PKR invested
 */
export function calcTotalInvested(items) {
  return items.reduce((sum, item) => sum + (item.allocatedAmount || 0), 0);
}

/**
 * Calculates the weighted expected return of the portfolio.
 * 
 * Formula: Σ (item.allocatedAmount / total) × item.expectedReturn
 * 
 * This tells you: if the portfolio performs as projected, what
 * is the blended annual return percentage?
 * 
 * Example:
 *   Item A: PKR 50,000 at 5% return
 *   Item B: PKR 50,000 at 15% return
 *   Total: PKR 100,000
 *   Weighted Return = (50000/100000 × 5) + (50000/100000 × 15) = 10%
 * 
 * @param {Array} items
 * @param {number} total - Total invested (avoids recalculating)
 * @returns {number} Weighted return percentage
 */
export function calcWeightedReturn(items, total) {
  if (total === 0) return 0;
  const weighted = items.reduce((sum, item) => {
    const weight = item.allocatedAmount / total;
    return sum + weight * item.expectedReturn;
  }, 0);
  return parseFloat(weighted.toFixed(2));
}

/**
 * Calculates how much of the portfolio (in %) is in each risk level.
 * 
 * Formula for each level: (sum of allocations in that level / total) × 100
 * 
 * @param {Array} items
 * @param {number} total
 * @returns {Object} { low: %, medium: %, high: % }
 */
export function calcRiskDistribution(items, total) {
  if (total === 0) return { low: 0, medium: 0, high: 0 };
  
  const dist = { low: 0, medium: 0, high: 0 };
  
  items.forEach((item) => {
    const level = item.riskLevel; // 'low', 'medium', or 'high'
    if (dist[level] !== undefined) {
      dist[level] += item.allocatedAmount;
    }
  });

  // Convert raw amounts to percentages
  return {
    low:    parseFloat(((dist.low    / total) * 100).toFixed(1)),
    medium: parseFloat(((dist.medium / total) * 100).toFixed(1)),
    high:   parseFloat(((dist.high   / total) * 100).toFixed(1)),
  };
}

/**
 * Calculates category distribution (what % is in savings, investment, etc.)
 * 
 * @param {Array} items
 * @param {number} total
 * @returns {Object} category → percentage
 */
export function calcCategoryDistribution(items, total) {
  if (total === 0) return {};
  
  const dist = {};
  items.forEach((item) => {
    const cat = item.category;
    dist[cat] = (dist[cat] || 0) + item.allocatedAmount;
  });

  // Convert to percentages
  const result = {};
  Object.keys(dist).forEach((cat) => {
    result[cat] = parseFloat(((dist[cat] / total) * 100).toFixed(1));
  });
  return result;
}

/**
 * Calculates a diversification score (0–100).
 * 
 * Logic: A perfect portfolio has equal spread across all 4 categories.
 * We measure deviation from that ideal and penalize concentration.
 * 
 * Score 80–100: Well diversified
 * Score 50–79: Moderately diversified
 * Score 0–49: Poorly diversified (concentrated)
 * 
 * @param {Array} items
 * @param {number} total
 * @returns {number} Score from 0 to 100
 */
export function calcDiversificationScore(items, total) {
  if (items.length === 0) return 0;
  if (items.length === 1) return 15; // single product = very low diversity

  const catDist = calcCategoryDistribution(items, total);
  const categories = Object.keys(catDist);
  const numCategories = categories.length;

  // Bonus for having multiple categories
  const categoryBonus = Math.min(numCategories * 20, 60); // max 60 points

  // Penalty for concentration — if any one category > 60%, penalize
  const maxConcentration = Math.max(...Object.values(catDist));
  const concentrationPenalty = maxConcentration > 60 ? (maxConcentration - 60) : 0;

  // Bonus for number of products
  const productBonus = Math.min(items.length * 5, 40); // max 40 points

  const score = categoryBonus + productBonus - concentrationPenalty;
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Projects future value of an investment using compound interest.
 * 
 * Formula: FV = P × (1 + r/100)^t
 * Where:
 *   P = principal (initial investment)
 *   r = annual return rate (%)
 *   t = time in years
 * 
 * @param {number} principal - Initial investment in PKR
 * @param {number} annualRate - Expected annual return (e.g., 8.5 for 8.5%)
 * @param {number} years - Investment duration
 * @returns {number} Future value in PKR
 */
export function calcProjectedValue(principal, annualRate, years) {
  if (!principal || !annualRate || !years) return principal || 0;
  const rate = annualRate / 100;
  return Math.round(principal * Math.pow(1 + rate, years));
}

/**
 * Generates projected return data for multiple time periods.
 * Used in the Return Projection Calculator on the ProductDetail page.
 * 
 * @param {number} principal
 * @param {number} annualRate
 * @returns {Array} [{ years, value, profit }]
 */
export function generateProjections(principal, annualRate) {
  const periods = [1, 2, 3, 5, 7, 10];
  return periods.map((years) => {
    const futureValue = calcProjectedValue(principal, annualRate, years);
    return {
      years,
      value:  futureValue,
      profit: futureValue - principal,
      profitPct: parseFloat((((futureValue - principal) / principal) * 100).toFixed(1)),
    };
  });
}

/**
 * Checks if portfolio has a dangerous concentration of high-risk products.
 * Returns a warning message if > 60% is in high-risk instruments.
 * 
 * @param {Object} riskDist - { low, medium, high } percentages
 * @returns {string|null} Warning message or null
 */
export function getPortfolioWarning(riskDist) {
  if (riskDist.high > 70) {
    return `⚠️ High Risk Alert: ${riskDist.high}% of your portfolio is in high-risk instruments. Consider rebalancing to reduce potential losses.`;
  }
  if (riskDist.high > 50) {
    return `⚠️ Caution: More than half your portfolio (${riskDist.high}%) is in high-risk products.`;
  }
  return null;
}
