/* ============================================================
   App.js
   
   Root component. Does:
   1. Fetches data from Fake Store API on mount (useEffect)
   2. Transforms raw API data into financial products
   3. Falls back to static data if API fails
   4. Wraps everything in Context providers
   5. Sets up all React Router routes
   ============================================================ */

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Context providers
import { PortfolioProvider }   from './contexts/PortfolioContext';
import { UserProfileProvider } from './contexts/UserProfileContext';

// Components
import Navbar from './components/Navbar';

// Pages
import Home            from './pages/Home';
import ProductListing  from './pages/ProductListing';
import ProductDetail   from './pages/ProductDetail';
import UserProfile     from './pages/UserProfile';
import Portfolio       from './pages/Portfolio';
import Recommendations from './pages/Recommendations';
import NotFound        from './pages/NotFound';

// Utilities
import { transformToFinancialProduct, FALLBACK_PRODUCTS } from './utils/transformData';

// Global styles
import './styles/global.css';
import './styles/shared.css';
import './styles/portfolio.css';

function App() {
  // Products state — populated by API or fallback
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  // Fetch from Fake Store API on component mount
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const response = await fetch('https://fakestoreapi.com/products');

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const rawData = await response.json();

        // Transform each raw product into a proper financial instrument
        // This is where the API data gets all required financial attributes
        const transformed = rawData.map(transformToFinancialProduct);

        // Merge transformed API products with our hand-crafted fallback products
        // This gives us a richer, more diverse dataset
        const allProducts = [...FALLBACK_PRODUCTS, ...transformed];
        setProducts(allProducts);

      } catch (err) {
        // If API fails, use our static fallback data so the app still works
        console.warn('API unavailable, using fallback data:', err.message);
        setError('Using cached product data (API unavailable)');
        setProducts(FALLBACK_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []); // Empty deps = run once on mount

  // Loading screen
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--navy-800)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold-400)', marginBottom: '20px' }}>
          ◈ FinVault
        </div>
        <div className="loading-spinner" />
        <p className="loading-text" style={{ marginTop: '14px' }}>Loading financial products...</p>
      </div>
    );
  }

  return (
    // Both contexts wrap everything so every page can access portfolio + profile
    <UserProfileProvider>
      <PortfolioProvider>
        <BrowserRouter>
          {/* Navbar is outside Routes so it shows on every page */}
          <Navbar />

          {/* Non-blocking API error notice */}
          {error && (
            <div style={{
              position: 'fixed', top: '64px', left: 0, right: 0, zIndex: 99,
              background: 'rgba(251, 191, 36, 0.1)', borderBottom: '1px solid rgba(251, 191, 36, 0.3)',
              padding: '8px 24px', fontSize: '12px', color: 'var(--risk-medium)',
              textAlign: 'center',
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* All routes defined here */}
          <Routes>
            {/* Home — pass products so it can select featured ones */}
            <Route path="/" element={<Home products={products} />} />

            {/* All products with filters */}
            <Route path="/products" element={<ProductListing products={products} />} />

            {/* Individual product — :id is extracted in ProductDetail via useParams() */}
            <Route path="/product/:id" element={<ProductDetail products={products} />} />

            {/* Financial profile form */}
            <Route path="/profile" element={<UserProfile products={products} />} />

            {/* Portfolio management */}
            <Route path="/portfolio" element={<Portfolio />} />

            {/* Personalized recommendations */}
            <Route path="/recommendations" element={<Recommendations products={products} />} />

            {/* 404 catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </PortfolioProvider>
    </UserProfileProvider>
  );
}

export default App;
