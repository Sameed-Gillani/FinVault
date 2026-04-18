/* ============================================================
   pages/Home.js
   
   Landing page with:
   - Platform overview hero
   - Quick stats (calculated from product data)
   - Category navigation cards
   - Dynamically selected featured products
   - CTA to create profile
   ============================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { usePortfolio } from '../contexts/PortfolioContext';
import '../styles/home.css';

const CATEGORIES = [
  { key: 'savings',    label: 'Savings',    icon: '🏦', color: 'var(--cat-savings)',    desc: 'Low risk, guaranteed returns' },
  { key: 'investment', label: 'Investments', icon: '📈', color: 'var(--cat-investment)', desc: 'Equity & mutual funds' },
  { key: 'insurance',  label: 'Insurance',   icon: '🛡️', color: 'var(--cat-insurance)',  desc: 'Protection + savings plans' },
  { key: 'crypto',     label: 'Crypto',      icon: '₿',  color: 'var(--cat-crypto)',     desc: 'High-risk digital assets' },
];

function selectFeaturedProducts(products) {
  const byCategory = {};
  products.forEach((p) => {
    if (!byCategory[p.category] || p.expectedReturn > byCategory[p.category].expectedReturn) {
      byCategory[p.category] = p;
    }
  });
  return Object.values(byCategory).slice(0, 5);
}

function Home({ products }) {
  const { addToPortfolio, isInPortfolio } = usePortfolio();
  

  const featured = selectFeaturedProducts(products);

  const totalProducts  = products.length;
  const avgReturn      = products.length
    ? (products.reduce((s, p) => s + p.expectedReturn, 0) / products.length).toFixed(1)
    : 0;
  const lowRiskCount   = products.filter((p) => p.riskLevel === 'low').length;
  const totalCategories = [...new Set(products.map((p) => p.category))].length;

  return (
    <div className="page-wrapper page-fade-in">

      {/* ============ HERO SECTION ============ */}
      <section className="hero">
        <div className="hero__bg-glow" />
        <div className="container hero__content">
          <div className="hero__eyebrow">Pakistan's Smart FinTech Platform</div>
          <h1 className="hero__title">
            Discover the Right
            <span className="hero__title-accent"> Financial Products</span>
            <br />for Your Goals
          </h1>
          <p className="hero__subtitle">
            From savings accounts to crypto — compare risk, returns, and liquidity across
            all product types. Build a personalized portfolio that actually matches your 
            financial profile.
          </p>
          <div className="hero__actions">
            <Link to="/profile" className="btn btn-primary hero__cta">
              Build My Profile →
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Explore Products
            </Link>
          </div>

          {/* Quick stats */}
          <div className="hero__stats">
            {[
              { value: totalProducts,    label: 'Products Listed' },
              { value: `${avgReturn}%`,  label: 'Avg. Expected Return' },
              { value: totalCategories,  label: 'Asset Categories' },
              { value: lowRiskCount,     label: 'Low-Risk Options' },
            ].map(({ value, label }) => (
              <div key={label} className="hero__stat">
                <span className="hero__stat-value">{value}</span>
                <span className="hero__stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CATEGORY NAV ============ */}
      <section className="container page-section">
        <div className="gold-line" />
        <h2 className="section-title">Explore by Category</h2>
        <p className="section-subtitle">Each asset class has different risk, return, and liquidity characteristics.</p>
        <div className="category-grid">
          {CATEGORIES.map(({ key, label, icon, color, desc }) => {
            const count = products.filter((p) => p.category === key).length;
            return (
              <Link
                key={key}
                to={`/products?category=${key}`}
                className="category-card"
                style={{ '--cat-color': color }}
              >
                <div className="category-card__icon">{icon}</div>
                <div className="category-card__name" style={{ color }}>{label}</div>
                <div className="category-card__count">{count} products</div>
                <div className="category-card__desc">{desc}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ============ FEATURED PRODUCTS ============ */}
      <section className="container page-section">
        <div className="gold-line" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div>
            <h2 className="section-title">Top Picks</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Highest-return product from each category — updated dynamically
            </p>
          </div>
          <Link to="/products" className="btn btn-secondary" style={{ fontSize: '13px' }}>
            View All →
          </Link>
        </div>
        <div className="products-grid">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToPortfolio={addToPortfolio}
              isInPortfolio={isInPortfolio(product.id)}
            />
          ))}
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section className="container page-section">
        <div className="gold-line" />
        <h2 className="section-title">How It Works</h2>
        <p className="section-subtitle">Three steps to a smarter investment decision.</p>
        <div className="how-grid">
          {[
            { step: '01', title: 'Build Your Profile', desc: 'Tell us your risk tolerance, investment horizon, and monthly capacity. Your profile is the engine behind personalized recommendations.', icon: '👤' },
            { step: '02', title: 'Get Recommendations', desc: "Our recommendation engine filters all products based on your profile — risk, liquidity, budget. No manual browsing needed.", icon: '⚡' },
            { step: '03', title: 'Build Your Portfolio', desc: 'Add products to your portfolio, allocate amounts, and track weighted returns and risk distribution in real time.', icon: '📊' },
          ].map(({ step, title, desc, icon }) => (
            <div key={step} className="how-card">
              <div className="how-card__step">{step}</div>
              <div className="how-card__icon">{icon}</div>
              <h3 className="how-card__title">{title}</h3>
              <p className="how-card__desc">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ CTA BANNER ============ */}
      <section className="container page-section">
        <div className="cta-banner">
          <div className="cta-banner__glow" />
          <h2 className="cta-banner__title">Ready to invest smarter?</h2>
          <p className="cta-banner__subtitle">
            Create your financial profile and get personalized product recommendations in under 2 minutes.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/profile" className="btn btn-primary" style={{ fontSize: '15px', padding: '12px 28px' }}>
              Create My Profile
            </Link>
            <Link to="/recommendations" className="btn btn-secondary" style={{ fontSize: '15px', padding: '12px 28px' }}>
              View Recommendations
            </Link>
          </div>
        </div>
      </section>

      {/* ============ DEVELOPER CREDIT ============ */}
      <section className="container" style={{ paddingBottom: '32px' }}>
        <div style={{
          borderTop: '1px solid rgba(201,168,76,0.15)',
          paddingTop: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}>
          <div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', color: 'var(--gold-400)' }}>
              Sameed Gillani
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginLeft: '10px' }}>
              Roll No. 23I-5554
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginLeft: '10px' }}>
              Section FT06-A
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            FAST National University — BS FinTech — Web Programming Assignment
          </div>
        </div>
      </section>

    </div>
  );
}

export default Home;