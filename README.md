# FinVault — Financial Product Discovery Platform

**FAST National University — BS FinTech — Web Programming Assignment**

## How to Run

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Project Structure

```
src/
├── App.jsx                      # Root: routing + API fetch + providers
├── contexts/
│   ├── PortfolioContext.jsx      # Global portfolio state
│   └── UserProfileContext.jsx   # Global user profile state
├── components/
│   ├── Navbar.jsx               # Persistent nav with portfolio badge
│   ├── ProductCard.jsx          # Card with CSS hover animation
│   ├── FilterPanel.jsx          # 6 filter controls (AND logic)
│   ├── RiskBadge.jsx            # Color-coded risk indicator
│   ├── ReturnDisplay.jsx        # Formatted return percentage
│   ├── PortfolioSummary.jsx     # Portfolio stats + risk bars
│   ├── PortfolioItem.jsx        # Editable portfolio row
│   ├── ProfileForm.jsx          # Financial profile form
│   └── RecommendationList.jsx   # Profile-filtered product list
├── pages/
│   ├── Home.jsx                 # / Landing page
│   ├── ProductListing.jsx       # /products All products + filters
│   ├── ProductDetail.jsx        # /product/:id Dynamic detail page
│   ├── UserProfile.jsx          # /profile Form + summary
│   ├── Portfolio.jsx            # /portfolio Manage investments
│   ├── Recommendations.jsx      # /recommendations Personalized
│   └── NotFound.jsx             # * 404
├── utils/
│   ├── transformData.js         # Fake Store API → FinTech products
│   ├── recommendationEngine.js  # Profile → matching products
│   └── portfolioCalculations.js # Weighted return, risk distribution
└── styles/                      # Pure CSS — no UI libraries
```

## Financial Logic

### Recommendation Engine
```
conservative → low risk only
moderate     → low + medium risk
aggressive   → all risk levels

Filter by: horizon, liquidity, budget (AND logic)
Sort by: relevance score + expected return
```

### Portfolio Calculations
- **Weighted Return** = Σ (allocation/total) × expectedReturn
- **Risk Distribution** = (level allocations / total) × 100
- **Projected Value** = P × (1 + r/100)^t

### Filter Logic (AND)
A product passes ALL filters simultaneously — risk, category, return range, liquidity, time horizon, min investment.

## Routes
| Route | Page |
|-------|------|
| `/` | Home — hero, featured products, categories |
| `/products` | All products with 6 filters |
| `/product/:id` | Detail — calculator, comparison, insights |
| `/profile` | Financial profile form |
| `/portfolio` | Portfolio management |
| `/recommendations` | Profile-based results |
| `*` | 404 |

## Tech Stack
React 18, React Router v6, Context API, Vite, Plain CSS
