/* ============================================================
   pages/ProductDetail.js
   
   Dynamic route page: /product/:id
   
   Features:
   - Full product info + attribute explanations
   - Decision insight (dynamically generated)
   - Risk visualization (progress bar)
   - Return projection calculator
   - Product comparison
   - Add to portfolio
   ============================================================ */

import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import RiskBadge from '../components/RiskBadge';
import ReturnDisplay from '../components/ReturnDisplay';
import { usePortfolio } from '../contexts/PortfolioContext';
import { generateProjections } from '../utils/portfolioCalculations';
import '../styles/productDetail.css';
import '../styles/shared.css';

// Attribute explanation text shown below each value
const ATTR_EXPLANATIONS = {
  expectedReturn: 'The annualized percentage gain projected over the investment period.',
  riskLevel:      'The probability of losing capital. Low = stable, High = volatile.',
  liquidity:      'How easily you can withdraw your money. Easy = anytime, Locked = fixed term.',
  timeHorizon:    'The recommended duration to hold this product for optimal results.',
  minInvestment:  'The smallest amount required to start investing in this product.',
  category:       'The asset class this product belongs to.',
};

/**
 * Dynamically generates decision insights based on product attributes.
 * This is NOT hardcoded — it builds sentences by checking each attribute.
 */
function generateDecisionInsight(product) {
  const insights = [];

  if (product.riskLevel === 'low') {
    insights.push('Suitable for conservative investors prioritizing capital preservation over high returns.');
  } else if (product.riskLevel === 'medium') {
    insights.push('Best for moderate investors who accept some volatility in exchange for better growth.');
  } else if (product.riskLevel === 'high') {
    insights.push('Only suitable for aggressive investors who are comfortable with significant volatility and potential losses.');
  }

  if (product.liquidity === 'locked') {
    insights.push('Requires a firm long-term commitment — early withdrawal typically incurs heavy penalties or is not permitted.');
  } else if (product.liquidity === 'easy') {
    insights.push('Funds remain accessible at any time, making this suitable as part of an emergency fund strategy.');
  } else {
    insights.push('Moderate lock-in means funds can be accessed with some notice or a small exit fee.');
  }

  if (product.timeHorizon === 'long') {
    insights.push('Optimal when held for 5+ years, allowing compound growth and volatility smoothing.');
  } else if (product.timeHorizon === 'short') {
    insights.push('Designed for short-term needs (1–2 years), making it ideal for near-term savings goals.');
  } else {
    insights.push('A medium-term investment (3–5 years) suitable for goals like education funding or a car purchase.');
  }

  if (product.category === 'crypto') {
    insights.push('⚠️ Cryptocurrency investments are highly speculative. Never invest more than you can afford to lose completely.');
  }

  if (product.category === 'insurance') {
    insights.push('This product combines protection with savings — consider it if you need life cover alongside investment growth.');
  }

  return insights;
}

// Risk level maps to a progress bar % and color
const RISK_METER_VALUES = {
  low:    { pct: 25, color: 'var(--risk-low)' },
  medium: { pct: 60, color: 'var(--risk-medium)' },
  high:   { pct: 92, color: 'var(--risk-high)' },
};

const CATEGORY_LABELS = {
  savings:    { label: 'Savings',    color: 'var(--cat-savings)' },
  investment: { label: 'Investment', color: 'var(--cat-investment)' },
  insurance:  { label: 'Insurance',  color: 'var(--cat-insurance)' },
  crypto:     { label: 'Crypto',     color: 'var(--cat-crypto)' },
};

function ProductDetail({ products }) {
  const { id }  = useParams(); // Extract the product ID from the URL
  const navigate = useNavigate();
  const { addToPortfolio, isInPortfolio, portfolio } = usePortfolio();

  const [justAdded, setJustAdded]         = useState(false);
  const [calcAmount, setCalcAmount]       = useState('');
  const [compareId, setCompareId]         = useState('');

  // Find the product by id — supports both string and number ids
  const product = products.find((p) => String(p.id) === String(id));

  // If no product found, show a proper 404 message
  if (!product) {
    return (
      <div className="page-wrapper page-fade-in">
        <div className="container" style={{ paddingTop: '80px', textAlign: 'center' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>🔍</div>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '12px' }}>Product Not Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            No product with ID "{id}" exists. It may have been removed.
          </p>
          <Link to="/products" className="btn btn-primary">← Back to Products</Link>
        </div>
      </div>
    );
  }

  const catStyle  = CATEGORY_LABELS[product.category] || CATEGORY_LABELS.investment;
  const riskMeter = RISK_METER_VALUES[product.riskLevel];
  const inPortfolio = isInPortfolio(product.id);
  const insights  = generateDecisionInsight(product);

  // Return projections for the calculator
  const projections = calcAmount && !isNaN(calcAmount) && calcAmount > 0
    ? generateProjections(Number(calcAmount), product.expectedReturn)
    : null;

  // Comparison product
  const compareProduct = products.find((p) => String(p.id) === String(compareId) && String(p.id) !== String(id));

  function handleAddToPortfolio() {
    if (inPortfolio) return;
    addToPortfolio(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 3000);
  }

  // All other products available for comparison
  const otherProducts = products.filter((p) => String(p.id) !== String(id));

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container" style={{ paddingTop: '32px', paddingBottom: '56px' }}>

        {/* Breadcrumb */}
        <div className="detail-breadcrumb">
          <Link to="/products">← All Products</Link>
          <span>/</span>
          <span style={{ color: catStyle.color }}>{catStyle.label}</span>
        </div>

        <div className="detail-layout">

          {/* ========== LEFT: Main Info ========== */}
          <div>
            {/* Header */}
            <div className="detail-header card">
              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ color: catStyle.color, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {catStyle.label}
                </span>
                <RiskBadge riskLevel={product.riskLevel} size="md" />
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 3vw, 2rem)', marginBottom: '16px' }}>
                {product.name}
              </h1>
              <ReturnDisplay value={product.expectedReturn} showTrend size="lg" />
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginTop: '16px', fontSize: '14px' }}>
                {product.description}
              </p>

              {/* Add to Portfolio */}
              <div style={{ marginTop: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  className={`btn ${inPortfolio || justAdded ? 'btn-success' : 'btn-primary'}`}
                  onClick={handleAddToPortfolio}
                  disabled={inPortfolio}
                  style={{ flex: '1', minWidth: '160px' }}
                >
                  {inPortfolio ? '✓ In Your Portfolio' : justAdded ? '✓ Added to Portfolio!' : '+ Add to Portfolio'}
                </button>
                <Link to="/portfolio" className="btn btn-secondary" style={{ flex: '1', minWidth: '120px' }}>
                  View Portfolio
                </Link>
              </div>
            </div>

            {/* ===== Attributes Table ===== */}
            <div className="card" style={{ marginTop: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px', fontSize: '1.05rem' }}>
                Financial Attributes
              </h3>
              <table className="comparison-table">
                <tbody>
                  {[
                    { key: 'category',       label: 'Category',         value: catStyle.label },
                    { key: 'expectedReturn', label: 'Expected Return',   value: `${product.expectedReturn}% p.a.` },
                    { key: 'riskLevel',      label: 'Risk Level',        value: product.riskLevel },
                    { key: 'liquidity',      label: 'Liquidity',         value: product.liquidity },
                    { key: 'timeHorizon',    label: 'Time Horizon',      value: `${product.timeHorizon} term` },
                    { key: 'minInvestment',  label: 'Min. Investment',   value: `PKR ${product.minInvestment.toLocaleString()}` },
                  ].map(({ key, label, value }) => (
                    <tr key={key}>
                      <td style={{ color: 'var(--text-muted)', fontWeight: 500, width: '40%' }}>{label}</td>
                      <td>
                        <div style={{ color: 'var(--text-primary)', fontFamily: key === 'expectedReturn' || key === 'minInvestment' ? 'var(--font-mono)' : 'inherit', color: key === 'expectedReturn' ? 'var(--gold-400)' : 'var(--text-primary)' }}>
                          {value}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {ATTR_EXPLANATIONS[key]}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ===== Risk Visualization ===== */}
            <div className="card" style={{ marginTop: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '4px', fontSize: '1.05rem' }}>Risk Level Visualization</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Visual gauge of this product's risk on a scale from conservative to aggressive
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                <span>Safe</span>
                <span>Moderate</span>
                <span>Aggressive</span>
              </div>
              <div className="risk-meter">
                <div
                  className="risk-meter__fill"
                  style={{ width: `${riskMeter.pct}%`, background: riskMeter.color }}
                />
              </div>
              <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '13px', color: riskMeter.color, fontWeight: 600 }}>
                {product.riskLevel.charAt(0).toUpperCase() + product.riskLevel.slice(1)} Risk — {riskMeter.pct}% on scale
              </div>
            </div>

            {/* ===== Decision Insight ===== */}
            <div className="card" style={{ marginTop: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '12px', fontSize: '1.05rem' }}>
                💡 Who Is This For?
              </h3>
              <div className="insight-box">
                {insights.map((insight, i) => (
                  <p key={i} style={{ marginBottom: i < insights.length - 1 ? '10px' : 0 }}>
                    {insight}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* ========== RIGHT: Calculator + Comparison ========== */}
          <div>
            {/* ===== Return Projection Calculator ===== */}
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '6px', fontSize: '1.05rem' }}>
                📊 Return Projection Calculator
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Enter an amount to see how it grows at {product.expectedReturn}% per year
              </p>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
                  PKR
                </span>
                <input
                  type="number"
                  className="form-input"
                  style={{ paddingLeft: '48px' }}
                  placeholder={`Min ${product.minInvestment.toLocaleString()}`}
                  value={calcAmount}
                  min={product.minInvestment}
                  step={5000}
                  onChange={(e) => setCalcAmount(e.target.value)}
                />
              </div>
              {calcAmount && Number(calcAmount) < product.minInvestment && (
                <div className="alert alert-warning" style={{ marginTop: '10px', fontSize: '12px' }}>
                  Minimum investment for this product is PKR {product.minInvestment.toLocaleString()}
                </div>
              )}

              {projections && Number(calcAmount) >= product.minInvestment && (
                <table className="projection-table">
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left' }}>Period</th>
                      <th>Value</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projections.map(({ years, value, profit }) => (
                      <tr key={years}>
                        <td>{years} yr{years > 1 ? 's' : ''}</td>
                        <td>PKR {value.toLocaleString()}</td>
                        <td className="profit-positive">+PKR {profit.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* ===== Product Comparison ===== */}
            <div className="card" style={{ marginTop: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '6px', fontSize: '1.05rem' }}>
                ⚖️ Compare with Another Product
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Select a product to compare side by side
              </p>
              <select
                className="form-select"
                value={compareId}
                onChange={(e) => setCompareId(e.target.value)}
              >
                <option value="">-- Select a product --</option>
                {otherProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.category})
                  </option>
                ))}
              </select>

              {compareProduct && (
                <div style={{ marginTop: '16px', overflowX: 'auto' }}>
                  <table className="comparison-table">
                    <thead>
                      <tr>
                        <th>Attribute</th>
                        <th style={{ color: 'var(--gold-400)' }}>{product.name.substring(0,22)}…</th>
                        <th style={{ color: 'var(--text-secondary)' }}>{compareProduct.name.substring(0,22)}…</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { label: 'Category',        a: product.category,                               b: compareProduct.category },
                        { label: 'Expected Return', a: `${product.expectedReturn}%`,                  b: `${compareProduct.expectedReturn}%` },
                        { label: 'Risk Level',      a: product.riskLevel,                              b: compareProduct.riskLevel },
                        { label: 'Liquidity',       a: product.liquidity,                              b: compareProduct.liquidity },
                        { label: 'Time Horizon',    a: `${product.timeHorizon} term`,                  b: `${compareProduct.timeHorizon} term` },
                        { label: 'Min. Investment', a: `PKR ${product.minInvestment.toLocaleString()}`, b: `PKR ${compareProduct.minInvestment.toLocaleString()}` },
                      ].map(({ label, a, b }) => (
                        <tr key={label}>
                          <td style={{ color: 'var(--text-muted)' }}>{label}</td>
                          <td style={{ color: 'var(--gold-300)', fontWeight: 500 }}>{a}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quick nav to recommendations */}
            <div className="card" style={{ marginTop: '20px', textAlign: 'center', padding: '20px' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Not sure if this is right for you?
              </p>
              <Link to="/recommendations" className="btn btn-secondary" style={{ width: '100%' }}>
                Get Personalized Recommendations →
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
