/* ============================================================
   components/PortfolioItem.js
   Single row in the portfolio list — shows product with
   editable allocation amount.
   ============================================================ */

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import RiskBadge from './RiskBadge';

function PortfolioItem({ item, onRemove, onUpdateAmount }) {
  const [editing, setEditing]   = useState(false);
  const [tempAmount, setTempAmount] = useState(item.allocatedAmount);

  function handleSave() {
    const parsed = Number(tempAmount);
    if (parsed >= item.minInvestment) {
      onUpdateAmount(item.id, parsed);
      setEditing(false);
    }
  }

  function handleCancel() {
    setTempAmount(item.allocatedAmount);
    setEditing(false);
  }

  // Estimated annual profit for this item
  const estimatedProfit = Math.round((item.allocatedAmount * item.expectedReturn) / 100);

  return (
    <div className="portfolio-item card" style={{ padding: '16px 20px' }}>
      <div className="portfolio-item__info">
        <Link to={`/product/${item.id}`} style={{ textDecoration: 'none' }}>
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', marginBottom: '6px', color: 'var(--text-primary)' }}>
            {item.name}
          </h4>
        </Link>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <RiskBadge riskLevel={item.riskLevel} size="sm" />
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {item.category}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--gold-400)', fontFamily: 'var(--font-mono)' }}>
            {item.expectedReturn}% p.a.
          </span>
        </div>
      </div>

      <div className="portfolio-item__allocation">
        {editing ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="number"
              value={tempAmount}
              min={item.minInvestment}
              step={5000}
              onChange={(e) => setTempAmount(e.target.value)}
              className="form-input"
              style={{ width: '140px' }}
              autoFocus
            />
            <button className="btn btn-primary btn-sm" onClick={handleSave}>Save</button>
            <button className="btn btn-secondary btn-sm" onClick={handleCancel}>Cancel</button>
          </div>
        ) : (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              PKR {item.allocatedAmount.toLocaleString()}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--success)' }}>
              +PKR {estimatedProfit.toLocaleString()}/yr (est.)
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => onRemove(item.id)}>
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

PortfolioItem.propTypes = {
  item:           PropTypes.object.isRequired,
  onRemove:       PropTypes.func.isRequired,
  onUpdateAmount: PropTypes.func.isRequired,
};

export default PortfolioItem;
