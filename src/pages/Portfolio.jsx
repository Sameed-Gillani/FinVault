/* ============================================================
   pages/Portfolio.js
   
   The Portfolio management page.
   Shows all added products, allows editing allocations,
   displays weighted return + risk distribution calculations.
   ============================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import PortfolioSummary from '../components/PortfolioSummary';
import PortfolioItem from '../components/PortfolioItem';
import { usePortfolio } from '../contexts/PortfolioContext';
import '../styles/shared.css';

function Portfolio() {
  const { portfolio, removeFromPortfolio, updateAllocation } = usePortfolio();
  const { items } = portfolio;

  // Empty state
  if (items.length === 0) {
    return (
      <div className="page-wrapper page-fade-in">
        <div className="container" style={{ paddingTop: '32px', paddingBottom: '56px' }}>
          <div className="gold-line" />
          <h1 className="section-title">My Portfolio</h1>
          <div className="empty-state card" style={{ marginTop: '40px' }}>
            <div style={{ fontSize: '56px', marginBottom: '16px' }}>📁</div>
            <h3>Your portfolio is empty</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>
              Browse products and click "Add to Portfolio" to start building your investment plan.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-primary">Explore Products →</Link>
              <Link to="/recommendations" className="btn btn-secondary">Get Recommendations</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container" style={{ paddingTop: '32px', paddingBottom: '56px' }}>
        <div className="gold-line" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '28px' }}>
          <div>
            <h1 className="section-title">My Portfolio</h1>
            <p className="section-subtitle">{items.length} product{items.length !== 1 ? 's' : ''} · Track your allocations and returns</p>
          </div>
          <Link to="/products" className="btn btn-secondary" style={{ fontSize: '13px' }}>
            + Add More
          </Link>
        </div>

        <div className="portfolio-layout">

          {/* ===== Left: Product list ===== */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', fontFamily: 'var(--font-body)', fontWeight: 600 }}>
              Holdings
            </h3>
            {items.map((item) => (
              <PortfolioItem
                key={item.id}
                item={item}
                onRemove={removeFromPortfolio}
                onUpdateAmount={updateAllocation}
              />
            ))}
          </div>

          {/* ===== Right: Summary stats ===== */}
          <div>
            <PortfolioSummary portfolio={portfolio} />

            {/* Category breakdown */}
            {Object.keys(portfolio.categoryDistribution).length > 0 && (
              <div className="card" style={{ marginTop: '16px' }}>
                <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '14px', fontFamily: 'var(--font-body)', fontWeight: 600 }}>
                  Category Breakdown
                </h4>
                {Object.entries(portfolio.categoryDistribution).map(([cat, pct]) => {
                  const colors = { savings: 'var(--cat-savings)', investment: 'var(--cat-investment)', insurance: 'var(--cat-insurance)', crypto: 'var(--cat-crypto)' };
                  return (
                    <div key={cat} style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                        <span style={{ color: colors[cat] || 'var(--text-secondary)', textTransform: 'capitalize' }}>{cat}</span>
                        <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{pct}%</span>
                      </div>
                      <div style={{ height: '5px', background: 'var(--navy-500)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: colors[cat], borderRadius: '3px', transition: 'width 0.5s ease' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick links */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Link to="/recommendations" className="btn btn-secondary" style={{ width: '100%', fontSize: '13px' }}>
                Get Product Recommendations
              </Link>
              <Link to="/products" className="btn btn-secondary" style={{ width: '100%', fontSize: '13px' }}>
                Browse All Products
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Portfolio;
