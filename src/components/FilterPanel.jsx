/* ============================================================
   components/FilterPanel.js
   
   All filter controls for the product listing page.
   When any filter changes, calls onFilterChange with the
   updated filters object, and the parent re-renders.
   ============================================================ */

import React from 'react';
import PropTypes from 'prop-types';
import '../styles/filterPanel.css';

function FilterPanel({ filters, onFilterChange, productCount }) {

  // Generic handler for simple select/input changes
  function handleChange(field, value) {
    onFilterChange({ ...filters, [field]: value });
  }

  // Multi-select checkbox toggle for riskLevel and category
  function handleMultiToggle(field, value) {
    const current = filters[field] || [];
    const updated  = current.includes(value)
      ? current.filter((v) => v !== value)   // remove if already selected
      : [...current, value];                  // add if not selected
    onFilterChange({ ...filters, [field]: updated });
  }

  // Reset all filters to defaults
  function handleReset() {
    onFilterChange({
      riskLevels:       [],
      categories:       [],
      minReturn:        0,
      maxReturn:        50,
      liquidity:        'all',
      timeHorizon:      'all',
      maxMinInvestment: 10000000,
    });
  }

  return (
    <div className="filter-panel">
      <div className="filter-panel__header">
        <h3 className="filter-panel__title">Filters</h3>
        <span className="filter-panel__count">{productCount} products</span>
        <button className="btn btn-ghost filter-panel__reset" onClick={handleReset}>
          Reset
        </button>
      </div>

      {/* ---- Risk Level (multi-select checkboxes) ---- */}
      <div className="filter-section">
        <div className="filter-section__label">Risk Level</div>
        {['low', 'medium', 'high'].map((level) => (
          <label key={level} className="filter-checkbox">
            <input
              type="checkbox"
              checked={filters.riskLevels?.includes(level) || false}
              onChange={() => handleMultiToggle('riskLevels', level)}
            />
            <span
              className="filter-checkbox__dot"
              style={{
                background:
                  level === 'low'
                    ? 'var(--risk-low)'
                    : level === 'medium'
                    ? 'var(--risk-medium)'
                    : 'var(--risk-high)',
              }}
            />
            <span className="filter-checkbox__label">
              {level.charAt(0).toUpperCase() + level.slice(1)} Risk
            </span>
          </label>
        ))}
      </div>

      {/* ---- Category (multi-select checkboxes) ---- */}
      <div className="filter-section">
        <div className="filter-section__label">Category</div>
        {[
          { value: 'savings',    label: 'Savings',    color: 'var(--cat-savings)' },
          { value: 'investment', label: 'Investment', color: 'var(--cat-investment)' },
          { value: 'insurance',  label: 'Insurance',  color: 'var(--cat-insurance)' },
          { value: 'crypto',     label: 'Crypto',     color: 'var(--cat-crypto)' },
        ].map(({ value, label, color }) => (
          <label key={value} className="filter-checkbox">
            <input
              type="checkbox"
              checked={filters.categories?.includes(value) || false}
              onChange={() => handleMultiToggle('categories', value)}
            />
            <span className="filter-checkbox__dot" style={{ background: color }} />
            <span className="filter-checkbox__label">{label}</span>
          </label>
        ))}
      </div>

      {/* ---- Return Range ---- */}
      <div className="filter-section">
        <div className="filter-section__label">
          Return Range: {filters.minReturn}% – {filters.maxReturn}%
        </div>
        <div className="filter-range-row">
          <input
            type="range"
            min="0"
            max="50"
            step="0.5"
            value={filters.minReturn}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (val <= filters.maxReturn) handleChange('minReturn', val);
            }}
            className="filter-range"
            aria-label="Minimum return"
          />
          <input
            type="range"
            min="0"
            max="50"
            step="0.5"
            value={filters.maxReturn}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (val >= filters.minReturn) handleChange('maxReturn', val);
            }}
            className="filter-range"
            aria-label="Maximum return"
          />
        </div>
      </div>

      {/* ---- Liquidity ---- */}
      <div className="filter-section">
        <div className="filter-section__label">Liquidity</div>
        <select
          className="form-select"
          value={filters.liquidity}
          onChange={(e) => handleChange('liquidity', e.target.value)}
        >
          <option value="all">Any Liquidity</option>
          <option value="easy">Easy Access</option>
          <option value="moderate">Moderate</option>
          <option value="locked">Locked</option>
        </select>
      </div>

      {/* ---- Time Horizon ---- */}
      <div className="filter-section">
        <div className="filter-section__label">Time Horizon</div>
        <select
          className="form-select"
          value={filters.timeHorizon}
          onChange={(e) => handleChange('timeHorizon', e.target.value)}
        >
          <option value="all">Any Duration</option>
          <option value="short">Short Term (1–2 yr)</option>
          <option value="medium">Medium Term (3–5 yr)</option>
          <option value="long">Long Term (5+ yr)</option>
        </select>
      </div>

      {/* ---- Min Investment Budget ---- */}
      <div className="filter-section">
        <div className="filter-section__label">Max Min. Investment (PKR)</div>
        <input
          type="number"
          className="form-input"
          value={filters.maxMinInvestment}
          min="0"
          step="5000"
          placeholder="e.g. 50000"
          onChange={(e) => handleChange('maxMinInvestment', Number(e.target.value))}
          aria-label="Maximum minimum investment"
        />
        <span className="filter-hint">Show products requiring up to this amount</span>
      </div>
    </div>
  );
}

FilterPanel.propTypes = {
  filters:        PropTypes.object.isRequired,
  onFilterChange: PropTypes.func.isRequired,
  productCount:   PropTypes.number.isRequired,
};

export default FilterPanel;
