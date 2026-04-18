/* ============================================================
   pages/Recommendations.js
   
   Personalized recommendations page.
   Guards itself — if no profile, prompts user to create one.
   Shows computed recommendations (never hardcoded).
   ============================================================ */

import React from 'react';
import { Link } from 'react-router-dom';
import RecommendationList from '../components/RecommendationList';
import { useUserProfile } from '../contexts/UserProfileContext';
import '../styles/shared.css';

function Recommendations({ products }) {
  const { profile, getProfileRecommendations, profileIsComplete } = useUserProfile();

  const recommendations = profileIsComplete() ? getProfileRecommendations(products) : [];

  // Guard: If no profile, show a prompt to create one
  if (!profileIsComplete()) {
    return (
      <div className="page-wrapper page-fade-in">
        <div className="container" style={{ paddingTop: '32px', paddingBottom: '56px', maxWidth: '600px' }}>
          <div className="gold-line" />
          <h1 className="section-title">Personalized Recommendations</h1>
          <div className="card" style={{ marginTop: '40px', textAlign: 'center', padding: '48px 32px' }}>
            <div style={{ fontSize: '52px', marginBottom: '16px' }}>👤</div>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '10px' }}>
              No Profile Found
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
              To receive personalized financial product recommendations, you need to
              create a financial profile first. It only takes 2 minutes and tells us
              your risk tolerance, investment horizon, and goals.
            </p>
            <Link to="/profile" className="btn btn-primary" style={{ fontSize: '15px', padding: '12px 28px' }}>
              Create My Profile →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container" style={{ paddingTop: '32px', paddingBottom: '56px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
          <div>
            <div className="gold-line" />
            <h1 className="section-title">Your Recommendations</h1>
          </div>
          <Link to="/profile" className="btn btn-secondary" style={{ fontSize: '13px' }}>
            Edit Profile
          </Link>
        </div>
        <p className="section-subtitle">
          Products curated by our recommendation engine based exclusively on your financial profile.
        </p>

        <RecommendationList recommendations={recommendations} profile={profile} />
      </div>
    </div>
  );
}

export default Recommendations;
