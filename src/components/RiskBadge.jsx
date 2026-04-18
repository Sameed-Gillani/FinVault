/* ============================================================
   components/RiskBadge.js
   
   A reusable badge showing risk level with color coding:
   Low  → Green
   Medium → Yellow/Amber
   High → Red
   ============================================================ */

import React from 'react';
import PropTypes from 'prop-types';

const RISK_CONFIG = {
  low:    { label: 'Low Risk',    color: 'var(--risk-low)',    bg: 'var(--risk-low-bg)' },
  medium: { label: 'Medium Risk', color: 'var(--risk-medium)', bg: 'var(--risk-medium-bg)' },
  high:   { label: 'High Risk',   color: 'var(--risk-high)',   bg: 'var(--risk-high-bg)' },
};

function RiskBadge({ riskLevel, size = 'md' }) {
  const config = RISK_CONFIG[riskLevel] || RISK_CONFIG.medium;
  
  const fontSize = size === 'sm' ? '10px' : size === 'lg' ? '13px' : '11px';
  const padding  = size === 'sm' ? '2px 8px' : size === 'lg' ? '5px 14px' : '3px 10px';

  return (
    <span
      style={{
        display:       'inline-flex',
        alignItems:    'center',
        gap:           '5px',
        padding,
        borderRadius:  '20px',
        fontSize,
        fontWeight:    600,
        letterSpacing: '0.03em',
        textTransform: 'uppercase',
        color:         config.color,
        background:    config.bg,
        border:        `1px solid ${config.color}30`,
        fontFamily:    'var(--font-body)',
        whiteSpace:    'nowrap',
      }}
    >
      {/* Dot indicator */}
      <span
        style={{
          width:        '6px',
          height:       '6px',
          borderRadius: '50%',
          background:   config.color,
          flexShrink:   0,
        }}
      />
      {config.label}
    </span>
  );
}

RiskBadge.propTypes = {
  riskLevel: PropTypes.oneOf(['low', 'medium', 'high']).isRequired,
  size:      PropTypes.oneOf(['sm', 'md', 'lg']),
};

RiskBadge.defaultProps = {
  size: 'md',
};

export default RiskBadge;
