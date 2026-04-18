/* ============================================================
   components/PortfolioSummary.js
   Shows the overall portfolio statistics panel.
   ============================================================ */

import React from 'react';
import PropTypes from 'prop-types';

function PortfolioSummary({ portfolio }) {
  const { totalInvested, weightedReturn, riskDistribution, diversificationScore, warning } = portfolio;

  // Color for diversification score
  const divColor =
    diversificationScore >= 70
      ? 'var(--risk-low)'
      : diversificationScore >= 40
      ? 'var(--risk-medium)'
      : 'var(--risk-high)';

  return (
    <div className="portfolio-summary card">
      <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '20px', fontSize: '1.1rem' }}>
        Portfolio Overview
      </h3>

      {warning && (
        <div className="alert alert-warning" style={{ marginBottom: '16px' }}>
          {warning}
        </div>
      )}

      <div className="ps-stats-grid">
        <div className="ps-stat">
          <span className="ps-stat__label">Total Invested</span>
          <span className="ps-stat__value">
            PKR {totalInvested.toLocaleString()}
          </span>
        </div>
        <div className="ps-stat">
          <span className="ps-stat__label">Weighted Return</span>
          <span className="ps-stat__value" style={{ color: 'var(--gold-400)', fontFamily: 'var(--font-mono)' }}>
            {weightedReturn}% p.a.
          </span>
        </div>
        <div className="ps-stat">
          <span className="ps-stat__label">Annual Profit (est.)</span>
          <span className="ps-stat__value" style={{ color: 'var(--success)' }}>
            PKR {Math.round(totalInvested * weightedReturn / 100).toLocaleString()}
          </span>
        </div>
        <div className="ps-stat">
          <span className="ps-stat__label">Diversification</span>
          <span className="ps-stat__value" style={{ color: divColor }}>
            {diversificationScore}/100
          </span>
        </div>
      </div>

      {/* Risk distribution bars */}
      <div style={{ marginTop: '20px' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '10px' }}>
          Risk Distribution
        </div>
        {[
          { label: 'Low',    value: riskDistribution.low,    color: 'var(--risk-low)' },
          { label: 'Medium', value: riskDistribution.medium, color: 'var(--risk-medium)' },
          { label: 'High',   value: riskDistribution.high,   color: 'var(--risk-high)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
              <span style={{ color, fontFamily: 'var(--font-mono)' }}>{value}%</span>
            </div>
            <div style={{ height: '6px', background: 'var(--navy-500)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${value}%`,
                background: color,
                borderRadius: '3px',
                transition: 'width 0.5s ease',
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

PortfolioSummary.propTypes = {
  portfolio: PropTypes.object.isRequired,
};

export default PortfolioSummary;
