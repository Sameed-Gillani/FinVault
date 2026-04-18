/* ============================================================
   components/ProductCard.js
   
   Displays a single financial product as a card.
   On hover: reveals extra details with smooth CSS transition.
   "Add to Portfolio" button shows state feedback.
   ============================================================ */

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import RiskBadge from './RiskBadge';
import ReturnDisplay from './ReturnDisplay';
import '../styles/productCard.css';

// Category badge colors
const CATEGORY_STYLES = {
  savings:    { color: 'var(--cat-savings)',    label: 'Savings' },
  investment: { color: 'var(--cat-investment)', label: 'Investment' },
  insurance:  { color: 'var(--cat-insurance)',  label: 'Insurance' },
  crypto:     { color: 'var(--cat-crypto)',     label: 'Crypto' },
};

const LIQUIDITY_ICONS = {
  easy:     '💧',
  moderate: '🔄',
  locked:   '🔒',
};

function ProductCard({ product, onAddToPortfolio, isInPortfolio }) {
  // Local state to show "Added ✓" feedback after clicking
  const [justAdded, setJustAdded] = useState(false);

  const catStyle = CATEGORY_STYLES[product.category] || CATEGORY_STYLES.investment;

  function handleAddClick(e) {
    e.preventDefault(); // don't navigate if card is wrapped in a link
    if (isInPortfolio || justAdded) return;

    onAddToPortfolio(product);
    setJustAdded(true);

    // Reset the "just added" feedback after 2 seconds
    setTimeout(() => setJustAdded(false), 2000);
  }

  return (
    <div className="product-card">
      {/* Top strip with category color */}
      <div
        className="product-card__strip"
        style={{ background: catStyle.color }}
      />

      {/* Main content */}
      <div className="product-card__body">
        {/* Header: category badge + portfolio indicator */}
        <div className="product-card__header">
          <span
            className="product-card__category"
            style={{ color: catStyle.color, borderColor: `${catStyle.color}40` }}
          >
            {catStyle.label}
          </span>
          {isInPortfolio && (
            <span className="product-card__in-portfolio">In Portfolio</span>
          )}
        </div>

        {/* Product name */}
        <h3 className="product-card__name">{product.name}</h3>

        {/* Expected return — prominently displayed */}
        <div className="product-card__return">
          <ReturnDisplay value={product.expectedReturn} showTrend={true} size="md" />
        </div>

        {/* Static info always visible */}
        <div className="product-card__meta">
          <RiskBadge riskLevel={product.riskLevel} size="sm" />
          <span className="product-card__min-investment">
            PKR {product.minInvestment.toLocaleString()}
          </span>
        </div>

        {/* Hover overlay — revealed on hover via CSS */}
        <div className="product-card__overlay">
          <div className="product-card__overlay-item">
            <span className="overlay-label">Liquidity</span>
            <span className="overlay-value">
              {LIQUIDITY_ICONS[product.liquidity]}{' '}
              {product.liquidity.charAt(0).toUpperCase() + product.liquidity.slice(1)}
            </span>
          </div>
          <div className="product-card__overlay-item">
            <span className="overlay-label">Time Horizon</span>
            <span className="overlay-value">
              {product.timeHorizon.charAt(0).toUpperCase() + product.timeHorizon.slice(1)} term
            </span>
          </div>
          <p className="product-card__desc">{product.description?.substring(0, 100)}...</p>
        </div>

        {/* Actions */}
        <div className="product-card__actions">
          <Link to={`/product/${product.id}`} className="btn btn-secondary btn-sm">
            View Details
          </Link>
          <button
            className={`btn btn-sm ${isInPortfolio || justAdded ? 'btn-success' : 'btn-primary'}`}
            onClick={handleAddClick}
            disabled={isInPortfolio}
            title={isInPortfolio ? 'Already in your portfolio' : 'Add to portfolio'}
          >
            {isInPortfolio
              ? '✓ Added'
              : justAdded
              ? '✓ Added!'
              : '+ Portfolio'}
          </button>
        </div>
      </div>
    </div>
  );
}

ProductCard.propTypes = {
  product:          PropTypes.object.isRequired,
  onAddToPortfolio: PropTypes.func.isRequired,
  isInPortfolio:    PropTypes.bool.isRequired,
};

export default ProductCard;
