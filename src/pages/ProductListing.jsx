/* ============================================================
   pages/ProductListing.js
   
   Shows all products with the FilterPanel.
   Filtering uses AND logic — a product must pass ALL active filters.
   ============================================================ */

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import ProductCard from '../components/ProductCard';
import { usePortfolio } from '../contexts/PortfolioContext';
import '../styles/shared.css';

// Default filter state — no filters active means show all
const DEFAULT_FILTERS = {
  riskLevels:       [],      // multi-select, empty = show all
  categories:       [],      // multi-select, empty = show all
  minReturn:        0,
  maxReturn:        50,
  liquidity:        'all',   // 'all' means no filter
  timeHorizon:      'all',
  maxMinInvestment: 10000000, // absurdly high = show all
};

/**
 * The core filter function — AND logic.
 * A product passes ONLY if it satisfies ALL active filters simultaneously.
 */
function applyFilters(products, filters) {
  return products.filter((p) => {
    // 1. Risk level filter (if any selected, must match one of them)
    const passRisk =
      filters.riskLevels.length === 0 ||
      filters.riskLevels.includes(p.riskLevel);

    // 2. Category filter (same multi-select logic)
    const passCat =
      filters.categories.length === 0 ||
      filters.categories.includes(p.category);

    // 3. Return range filter (product's return must be within min–max)
    const passReturn =
      p.expectedReturn >= filters.minReturn &&
      p.expectedReturn <= filters.maxReturn;

    // 4. Liquidity filter ('all' bypasses it)
    const passLiquidity =
      filters.liquidity === 'all' ||
      p.liquidity === filters.liquidity;

    // 5. Time horizon filter
    const passHorizon =
      filters.timeHorizon === 'all' ||
      p.timeHorizon === filters.timeHorizon;

    // 6. Min investment budget filter (only show products user can afford)
    const passInvestment =
      p.minInvestment <= filters.maxMinInvestment;

    // ALL must be true (AND logic)
    return passRisk && passCat && passReturn && passLiquidity && passHorizon && passInvestment;
  });
}

function ProductListing({ products }) {
  const { addToPortfolio, isInPortfolio } = usePortfolio();
  const [searchParams] = useSearchParams();

  // Initialize filters — pre-select category if URL has ?category=...
  const [filters, setFilters] = useState(() => {
    const urlCategory = searchParams.get('category');
    return {
      ...DEFAULT_FILTERS,
      categories: urlCategory ? [urlCategory] : [],
    };
  });

  const [sortBy, setSortBy] = useState('return-desc');
  const [animKey, setAnimKey] = useState(0); // bumped to re-trigger grid animation

  // Re-trigger animation when filters change
  useEffect(() => {
    setAnimKey((k) => k + 1);
  }, [filters]);

  // Apply filters then sort — useMemo so it only recalculates when needed
  const filteredProducts = useMemo(() => {
    const filtered = applyFilters(products, filters);

    // Sort
    return [...filtered].sort((a, b) => {
      if (sortBy === 'return-desc')    return b.expectedReturn - a.expectedReturn;
      if (sortBy === 'return-asc')     return a.expectedReturn - b.expectedReturn;
      if (sortBy === 'investment-asc') return a.minInvestment - b.minInvestment;
      if (sortBy === 'investment-desc') return b.minInvestment - a.minInvestment;
      if (sortBy === 'risk-low')       {
        const order = { low: 0, medium: 1, high: 2 };
        return order[a.riskLevel] - order[b.riskLevel];
      }
      return 0;
    });
  }, [products, filters, sortBy]);

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container" style={{ paddingTop: '32px', paddingBottom: '48px' }}>

        {/* Page header */}
        <div style={{ marginBottom: '28px' }}>
          <div className="gold-line" />
          <h1 className="section-title">All Financial Products</h1>
          <p className="section-subtitle">
            Filter by risk, return, liquidity, and more. All filters use AND logic.
          </p>
        </div>

        {/* Sort bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sort by:</span>
          <select
            className="form-select"
            style={{ width: 'auto', fontSize: '13px', padding: '7px 30px 7px 12px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="return-desc">Highest Return</option>
            <option value="return-asc">Lowest Return</option>
            <option value="investment-asc">Lowest Min. Investment</option>
            <option value="investment-desc">Highest Min. Investment</option>
            <option value="risk-low">Safest First</option>
          </select>
        </div>

        {/* Main layout: filters sidebar + product grid */}
        <div className="products-layout">
          {/* Filter sidebar */}
          <FilterPanel
            filters={filters}
            onFilterChange={setFilters}
            productCount={filteredProducts.length}
          />

          {/* Product grid */}
          <div>
            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                <h3>No products match your filters</h3>
                <p style={{ marginTop: '8px', color: 'var(--text-muted)' }}>
                  Try removing some filters or expanding the return range.
                </p>
              </div>
            ) : (
              <div key={animKey} className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToPortfolio={addToPortfolio}
                    isInPortfolio={isInPortfolio(product.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductListing;
