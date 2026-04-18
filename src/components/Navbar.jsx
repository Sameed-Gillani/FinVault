/* ============================================================
   components/Navbar.js
   
   Persistent navigation bar shown on every page.
   Shows active route + portfolio item count badge.
   ============================================================ */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePortfolio } from '../contexts/PortfolioContext';
import '../styles/navbar.css';

const NAV_LINKS = [
  { path: '/',                label: 'Home' },
  { path: '/products',        label: 'Explore' },
  { path: '/recommendations', label: 'For Me' },
  { path: '/portfolio',       label: 'Portfolio' },
  { path: '/profile',         label: 'Profile' },
];

function Navbar() {
  const location     = useLocation();
  const { portfolio } = usePortfolio();
  const [menuOpen, setMenuOpen] = useState(false);

  const portfolioCount = portfolio.items.length;

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        {/* Brand */}
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <span className="navbar__brand-icon">◈</span>
          <span className="navbar__brand-name">FinVault</span>
        </Link>

        {/* Desktop nav links */}
        <ul className="navbar__links">
          {NAV_LINKS.map(({ path, label }) => {
            const isActive = location.pathname === path;
            return (
              <li key={path}>
                <Link
                  to={path}
                  className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                >
                  {label}
                  {label === 'Portfolio' && portfolioCount > 0 && (
                    <span className="navbar__badge">{portfolioCount}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Mobile hamburger */}
        <button
          className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="navbar__mobile-menu">
          {NAV_LINKS.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`navbar__mobile-link ${location.pathname === path ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {label}
              {label === 'Portfolio' && portfolioCount > 0 && (
                <span className="navbar__badge">{portfolioCount}</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
