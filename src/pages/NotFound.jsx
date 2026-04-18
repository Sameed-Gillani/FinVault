/* pages/NotFound.js */
import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="page-wrapper page-fade-in">
      <div className="container" style={{ paddingTop: '100px', textAlign: 'center', maxWidth: '500px' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '5rem', color: 'var(--gold-500)', fontWeight: 700, lineHeight: 1 }}>
          404
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: '16px 0 12px' }}>
          Page Not Found
        </h2>
        <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '28px' }}>
          The page you're looking for doesn't exist. It may have been removed or the URL is incorrect.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">Go to Home</Link>
          <Link to="/products" className="btn btn-secondary">Browse Products</Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
