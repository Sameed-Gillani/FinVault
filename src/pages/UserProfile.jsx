/* ============================================================
   pages/UserProfile.js
   
   The Financial Profile page.
   The form collects the user's financial preferences and
   saves them to context (+ localStorage for persistence).
   
   After saving, shows a summary + link to recommendations.
   ============================================================ */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ProfileForm from '../components/ProfileForm';
import { useUserProfile } from '../contexts/UserProfileContext';

const RISK_BADGES = {
  conservative: { label: 'Conservative 🛡️', color: 'var(--risk-low)' },
  moderate:     { label: 'Moderate ⚖️',     color: 'var(--risk-medium)' },
  aggressive:   { label: 'Aggressive 🚀',   color: 'var(--risk-high)' },
};

function UserProfile({ products }) {
  const { profile, updateProfile, clearProfile, getProfileRecommendations, profileIsComplete } = useUserProfile();
  const [isEditing, setIsEditing] = useState(!profile);
  const [draftProfile, setDraftProfile] = useState(null);

  function handleSubmit(formData) {
    updateProfile(formData);
    setIsEditing(false);
  }

  // Count how many products match the current profile
  const matchCount = profile ? getProfileRecommendations(products).length : 0;

  return (
    <div className="page-wrapper page-fade-in">
      <div className="container" style={{ paddingTop: '32px', paddingBottom: '56px', maxWidth: '840px' }}>
        <div className="gold-line" />
        <h1 className="section-title">Your Financial Profile</h1>
        <p className="section-subtitle">
          Tell us about your financial goals. We'll use this to show products that actually match your situation.
        </p>

        {/* ===== If profile exists AND not editing: show summary ===== */}
        {profile && !isEditing && (
          <div style={{ marginBottom: '32px' }}>

            {/* Profile saved banner */}
            <div className="alert alert-success" style={{ marginBottom: '20px' }}>
              ✓ Your profile is saved. Based on it, {matchCount} product{matchCount !== 1 ? 's' : ''} match your criteria.
            </div>

            {/* Summary card */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>Profile Summary</h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                    Edit Profile
                  </button>
                  <button className="btn btn-danger" style={{ fontSize: '12px' }} onClick={clearProfile}>
                    Clear Profile
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
                {[
                  {
                    label: 'Risk Tolerance',
                    value: RISK_BADGES[profile.riskTolerance]?.label || profile.riskTolerance,
                    color: RISK_BADGES[profile.riskTolerance]?.color,
                  },
                  {
                    label: 'Investment Horizon',
                    value: { short: 'Short Term (1–2 yrs)', medium: 'Medium Term (3–5 yrs)', long: 'Long Term (5+ yrs)' }[profile.investmentHorizon],
                  },
                  {
                    label: 'Monthly Capacity',
                    value: `PKR ${Number(profile.monthlyCapacity).toLocaleString()}`,
                    mono: true,
                  },
                  {
                    label: 'Liquidity Preference',
                    value: { easy: 'Easy Access 💧', moderate: 'Moderate 🔄', locked: 'Can Lock 🔒' }[profile.liquidityPreference],
                  },
                  {
                    label: 'Investment Goal',
                    value: {
                      'wealth-building':   'Wealth Building 💰',
                      'retirement':        'Retirement 🏖️',
                      'emergency-fund':    'Emergency Fund 🚨',
                      'specific-purchase': 'Specific Purchase 🏠',
                    }[profile.investmentGoal],
                  },
                  {
                    label: 'Matching Products',
                    value: `${matchCount} products`,
                    color: 'var(--gold-400)',
                    mono: true,
                  },
                ].map(({ label, value, color, mono }) => (
                  <div key={label} style={{
                    background: 'var(--navy-700)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                  }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>
                      {label}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: color || 'var(--text-primary)',
                      fontFamily: mono ? 'var(--font-mono)' : 'var(--font-body)',
                    }}>
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* What this profile does */}
            <div className="card" style={{ marginTop: '20px' }}>
              <h4 style={{ marginBottom: '12px', fontWeight: 600 }}>How Your Profile Affects Recommendations</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  {
                    point: `Risk tolerance "${profile.riskTolerance}"`,
                    detail: {
                      conservative: 'Only low-risk products are shown to you.',
                      moderate:     'Low and medium-risk products are included.',
                      aggressive:   'All risk levels are included in your results.',
                    }[profile.riskTolerance],
                  },
                  {
                    point: `Investment capacity PKR ${Number(profile.monthlyCapacity).toLocaleString()}`,
                    detail: 'Products with minimum investment above this amount are excluded.',
                  },
                  {
                    point: `Horizon: ${profile.investmentHorizon} term`,
                    detail: 'Only products matching or shorter than your horizon are shown.',
                  },
                ].map(({ point, detail }) => (
                  <div key={point} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--gold-500)', fontSize: '16px', marginTop: '1px' }}>◈</span>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{point}: </span>
                      <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
              <Link to="/recommendations" className="btn btn-primary" style={{ fontSize: '15px', padding: '12px 24px' }}>
                See My {matchCount} Recommendations →
              </Link>
              <Link to="/products" className="btn btn-secondary">
                Browse All Products
              </Link>
            </div>
          </div>
        )}

        {/* ===== Profile Form ===== */}
        {(isEditing || !profile) && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                {profile ? 'Update Your Profile' : 'Create Your Financial Profile'}
              </h3>
              {profile && isEditing && (
                <button className="btn btn-ghost" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
              )}
            </div>
            <ProfileForm
              profile={profile}
              onSubmit={handleSubmit}
              onChange={setDraftProfile}
            />
          </div>
        )}

      </div>
    </div>
  );
}

export default UserProfile;
