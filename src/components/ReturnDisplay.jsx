/* ============================================================
   components/ReturnDisplay.js
   
   Displays expected return % with optional trend arrow.
   The gold color makes high returns visually satisfying.
   ============================================================ */

import React from 'react';
import PropTypes from 'prop-types';

function ReturnDisplay({ value, showTrend = false, size = 'md' }) {
  const fontSize   = size === 'lg' ? '1.8rem' : size === 'sm' ? '0.9rem' : '1.1rem';
  const labelSize  = size === 'lg' ? '12px'   : '11px';

  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
      {showTrend && (
        <span style={{ color: 'var(--gold-500)', fontSize: '14px' }}>↑</span>
      )}
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize,
          fontWeight: 600,
          color:      'var(--gold-400)',
          lineHeight: 1,
        }}
      >
        {value}%
      </span>
      <span
        style={{
          fontSize:   labelSize,
          color:      'var(--text-muted)',
          fontWeight: 400,
          letterSpacing: '0.02em',
        }}
      >
        p.a.
      </span>
    </div>
  );
}

ReturnDisplay.propTypes = {
  value:     PropTypes.number.isRequired,
  showTrend: PropTypes.bool,
  size:      PropTypes.oneOf(['sm', 'md', 'lg']),
};

export default ReturnDisplay;
