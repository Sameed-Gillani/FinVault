/* ============================================================
   utils/transformData.js
   Transforms raw Fake Store API data into proper FinTech
   financial product objects with consistent attributes.
   
   Key principle: The SAME product ALWAYS gets the SAME
   financial attributes — no randomness on every render.
   We use the product's id (a fixed number) as a seed for
   any "variability" so results are deterministic.
   ============================================================ */

// Maps Fake Store categories to our financial categories
const CATEGORY_MAP = {
  'electronics':      'investment',
  'jewelery':         'savings',
  "men's clothing":   'insurance',
  "women's clothing": 'crypto',
};

// Each financial category has a fixed risk level
const CATEGORY_RISK = {
  investment: 'medium',
  savings:    'low',
  insurance:  'low',
  crypto:     'high',
};

// Liquidity is determined by category — makes real-world sense:
// savings = easy access, investment = moderate lock-in, 
// insurance = locked (you can't withdraw easily), crypto = easy (exchanges are 24/7)
const CATEGORY_LIQUIDITY = {
  investment: 'moderate',
  savings:    'easy',
  insurance:  'locked',
  crypto:     'easy',
};

// Time horizon based on risk level — low risk = shorter term acceptable
// high risk (crypto) = long term to ride out volatility
const RISK_TIME_HORIZON = {
  low:    'short',
  medium: 'medium',
  high:   'long',
};

/**
 * Generates a deterministic "pseudo-random" number in a range
 * based on the product's fixed id. This way, the same product
 * always maps to the same return value — no flickering.
 *
 * @param {number} id - Product ID (used as seed)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} A stable decimal in range [min, max]
 */
function deterministicReturn(id, min, max) {
  // Use a simple hash function on the id to get a stable fraction
  const hash = (id * 2654435761) % 1000;
  const fraction = hash / 1000; // always between 0 and 1
  const result = min + fraction * (max - min);
  return parseFloat(result.toFixed(2));
}

// Return ranges by risk — matches real-world financial data
const RETURN_RANGES = {
  low:    { min: 3,  max: 7  },  // 3–7%:  savings accounts, insurance
  medium: { min: 7,  max: 13 },  // 7–13%: equity mutual funds
  high:   { min: 13, max: 28 },  // 13–28%: crypto, high-risk stocks
};

// Product names that sound like actual Pakistani financial products
const PRODUCT_NAME_MAP = {
  investment: [
    'National Savings Certificate',
    'Pakistan Stock Exchange Fund',
    'HBL Multi-Asset Fund',
    'UBL Stock Advantage Fund',
    'Meezan Islamic Growth Fund',
    'Atlas Stock Market Fund',
  ],
  savings: [
    'High-Yield Savings Account',
    'Premium Savings Deposit',
    'Digital Savings Plan',
    'SmartSaver Flexi Account',
    'Growth Plus Savings',
    'Profit Maximizer Account',
  ],
  insurance: [
    'Jubilee Life Takaful Plan',
    'EFU Whole Life Policy',
    'State Life Endowment Plan',
    'Family Shield Insurance',
    'Income Protection Cover',
    'Wealth Accumulation Policy',
  ],
  crypto: [
    'Bitcoin Investment Trust',
    'Ethereum Growth Fund',
    'Crypto Diversified Portfolio',
    'Digital Asset Index Fund',
    'Blockchain Opportunity Fund',
    'Altcoin Strategic Reserve',
  ],
};

/**
 * Selects a product name based on category and product id (deterministic)
 */
function getProductName(category, id) {
  const names = PRODUCT_NAME_MAP[category] || PRODUCT_NAME_MAP.investment;
  return names[id % names.length];
}

/**
 * Main transformation function.
 * Takes a raw Fake Store API product and returns a proper
 * financial instrument object with all required attributes.
 *
 * @param {Object} apiProduct - Raw product from Fake Store API
 * @returns {Object} Financial product with all required attributes
 */
export function transformToFinancialProduct(apiProduct) {
  // Step 1: Map the raw category to a financial category
  const category = CATEGORY_MAP[apiProduct.category] || 'investment';

  // Step 2: Get risk level from category (consistent, not random)
  const riskLevel = CATEGORY_RISK[category];

  // Step 3: Get return range for this risk level
  const { min, max } = RETURN_RANGES[riskLevel];

  // Step 4: Calculate expected return deterministically using product id
  const expectedReturn = deterministicReturn(apiProduct.id, min, max);

  // Step 5: Scale API price to PKR minimum investment
  // Fake Store prices are in USD ($10 - $1000),
  // we multiply by 1000 to get PKR and round to nearest 5000
  const rawPKR = Math.round(apiProduct.price * 1000);
  const minInvestment = Math.ceil(rawPKR / 5000) * 5000; // round up to nearest 5k

  // Step 6: Assign a real-sounding Pakistani product name
  const name = getProductName(category, apiProduct.id);

  // Step 7: Build the final financial product object
  return {
    id:             apiProduct.id,
    name:           name,
    category:       category,
    description:    buildDescription(category, riskLevel, expectedReturn, minInvestment),
    expectedReturn: expectedReturn,
    riskLevel:      riskLevel,
    liquidity:      CATEGORY_LIQUIDITY[category],
    timeHorizon:    RISK_TIME_HORIZON[riskLevel],
    minInvestment:  minInvestment,
    image:          apiProduct.image,
    // Keep original for reference during viva / API structure change
    _original:      { category: apiProduct.category, price: apiProduct.price },
  };
}

/**
 * Builds a realistic product description based on financial attributes
 */
function buildDescription(category, riskLevel, expectedReturn, minInvestment) {
  const descriptions = {
    savings: `A SECP-regulated savings instrument offering ${expectedReturn}% annual profit rate. Capital is fully protected with government backing. Ideal for conservative investors seeking steady, halal returns with full liquidity. Minimum opening deposit of PKR ${minInvestment.toLocaleString()}.`,
    
    investment: `A diversified investment fund managed by SECP-licensed asset managers, targeting ${expectedReturn}% annualized returns through equity and debt instruments. Subject to market risk. Suitable for investors with a ${riskLevel} risk appetite and medium to long-term horizon.`,
    
    insurance: `A Takaful-compliant life insurance plan combining coverage with a savings component. Projected cash value growth of ${expectedReturn}% per annum over the policy term. Early surrender may result in capital loss. Licensed by SECP and supervised by State Life.`,
    
    crypto: `A professionally managed digital asset fund providing exposure to top-tier cryptocurrencies. High-return potential at ${expectedReturn}% annualized, accompanied by significant price volatility. Only suitable for investors who fully understand and can absorb the risk of total loss.`,
  };
  return descriptions[category] || descriptions.investment;
}

/**
 * Fallback static products in case the API is unavailable.
 * These are hand-crafted, internally consistent Pakistani financial products.
 */
export const FALLBACK_PRODUCTS = [
  {
    id: 'sav-001', name: 'National Savings Certificate', category: 'savings',
    description: 'Government-backed savings instrument with guaranteed profit. Zero risk to principal. Ideal for conservative investors who want safe, predictable returns in PKR.',
    expectedReturn: 5.5, riskLevel: 'low', liquidity: 'easy', timeHorizon: 'short', minInvestment: 10000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/C9A84C?text=NSC',
  },
  {
    id: 'sav-002', name: 'HBL Premium Savings Account', category: 'savings',
    description: 'High-yield savings with Shariah-compliant profit rates. No lock-in period. Access funds anytime through digital banking.',
    expectedReturn: 4.2, riskLevel: 'low', liquidity: 'easy', timeHorizon: 'short', minInvestment: 5000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/60A5FA?text=HBL',
  },
  {
    id: 'inv-001', name: 'Meezan Islamic Equity Fund', category: 'investment',
    description: 'Shariah-screened diversified equity fund investing in Pakistani blue-chip companies. Professionally managed by Meezan Asset Management.',
    expectedReturn: 11.8, riskLevel: 'medium', liquidity: 'moderate', timeHorizon: 'medium', minInvestment: 50000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/A78BFA?text=Meezan',
  },
  {
    id: 'inv-002', name: 'Atlas Stock Market Fund', category: 'investment',
    description: 'Open-end equity fund targeting capital appreciation through a well-diversified PSX portfolio. SECP-regulated.',
    expectedReturn: 9.3, riskLevel: 'medium', liquidity: 'moderate', timeHorizon: 'long', minInvestment: 25000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/A78BFA?text=Atlas',
  },
  {
    id: 'ins-001', name: 'Jubilee Life Takaful Plan', category: 'insurance',
    description: 'Comprehensive Takaful coverage combining life protection with a disciplined savings mechanism. Suitable for long-term wealth building with family protection.',
    expectedReturn: 6.5, riskLevel: 'low', liquidity: 'locked', timeHorizon: 'long', minInvestment: 30000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/34D399?text=Jubilee',
  },
  {
    id: 'ins-002', name: 'EFU Endowment Policy', category: 'insurance',
    description: 'Fixed-term life insurance endowment offering guaranteed maturity benefit. Premiums locked for policy duration — early withdrawal incurs surrender charges.',
    expectedReturn: 5.8, riskLevel: 'low', liquidity: 'locked', timeHorizon: 'long', minInvestment: 20000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/34D399?text=EFU',
  },
  {
    id: 'cry-001', name: 'Bitcoin Investment Trust', category: 'crypto',
    description: 'Regulated Bitcoin exposure through a trust structure. Targets aggressive growth investors. Extreme volatility — value can drop 50%+ in weeks. Only invest what you can afford to lose.',
    expectedReturn: 22.5, riskLevel: 'high', liquidity: 'easy', timeHorizon: 'long', minInvestment: 15000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/FB923C?text=BTC',
  },
  {
    id: 'cry-002', name: 'Crypto Diversified Portfolio', category: 'crypto',
    description: 'Basket of top 10 cryptocurrencies by market cap. Reduces single-coin risk while maintaining high return potential. Highly speculative. Not suitable for conservative investors.',
    expectedReturn: 18.7, riskLevel: 'high', liquidity: 'easy', timeHorizon: 'long', minInvestment: 10000,
    image: 'https://via.placeholder.com/200x150/0A0F1E/FB923C?text=Crypto',
  },
];
