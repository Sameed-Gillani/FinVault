/* ============================================================
   components/RecommendationList.js
   Displays the list of recommended products with a profile summary.
   ============================================================ */

import React from 'react';
import PropTypes from 'prop-types';
import ProductCard from './ProductCard';
import { usePortfolio } from '../contexts/PortfolioContext';

const PROFILE_LABELS = {
  riskTolerance:      { conservative: 'Conservative 🛡️', moderate: 'Moderate ⚖️', aggressive: 'Aggressive 🚀' },
  investmentHorizon:  { short: 'Short Term', medium: 'Medium Term', long: 'Long Term' },
  liquidityPreference: { easy: 'Easy Access', moderate: 'Moderate', locked: 'Can Lock Funds' },
  investmentGoal:     {
    'wealth-building': 'Wealth Building',
    'retirement': 'Retirement',
    'emergency-fund': 'Emergency Fund',
    'specific-purchase': 'Specific Purchase',
  },
};

function RecommendationList({ recommendations, profile }) {
  const { addToPortfolio, isInPortfolio } = usePortfolio();

  if (!profile) return null;

  return (
    <div className="recommendation-list">
      {/* Profile summary chip row */}
      <div className="rec-profile-summary">
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Your profile:</span>
        {[
          PROFILE_LABELS.riskTolerance[profile.riskTolerance],
          PROFILE_LABELS.investmentHorizon[profile.investmentHorizon],
          `PKR ${Number(profile.monthlyCapacity).toLocaleString()} capacity`,
          PROFILE_LABELS.liquidityPreference[profile.liquidityPreference],
        ].map((label) => (
          label && (
            <span key={label} className="rec-chip">{label}</span>
          )
        ))}
      </div>

      {/* Result count */}
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
        {recommendations.length === 0
          ? 'No products match your current profile. Try adjusting your criteria.'
          : `Found ${recommendations.length} product${recommendations.length !== 1 ? 's' : ''} matching your financial profile.`}
      </p>

      {/* Products grid */}
      {recommendations.length > 0 ? (
        <div className="products-grid">
          {recommendations.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToPortfolio={addToPortfolio}
              isInPortfolio={isInPortfolio(product.id)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
          <h3>No Matches Found</h3>
          <p style={{ marginTop: '8px' }}>
            Try increasing your investment capacity or broadening your risk tolerance.
          </p>
        </div>
      )}
    </div>
  );
}

RecommendationList.propTypes = {
  recommendations: PropTypes.array.isRequired,
  profile:         PropTypes.object,
};

export default RecommendationList;
