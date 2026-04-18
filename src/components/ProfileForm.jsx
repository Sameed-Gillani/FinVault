/* ============================================================
   components/ProfileForm.js
   
   Controlled form for collecting user's financial profile.
   Every field uses useState via onChange — no uncontrolled inputs.
   ============================================================ */

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import '../styles/profileForm.css';

// Validation rules for each field
function validateProfile(data) {
  const errors = {};
  if (!data.riskTolerance)      errors.riskTolerance      = 'Please select your risk tolerance.';
  if (!data.investmentHorizon)  errors.investmentHorizon  = 'Please select your investment horizon.';
  if (!data.monthlyCapacity || data.monthlyCapacity < 1000)
    errors.monthlyCapacity = 'Minimum investment capacity is PKR 1,000.';
  if (!data.liquidityPreference) errors.liquidityPreference = 'Please select liquidity preference.';
  if (!data.investmentGoal)     errors.investmentGoal     = 'Please select an investment goal.';
  return errors;
}

function ProfileForm({ profile, onSubmit, onChange }) {
  // Form state — prefilled with existing profile if editing
  const [formData, setFormData] = useState({
    riskTolerance:      profile?.riskTolerance      || '',
    investmentHorizon:  profile?.investmentHorizon  || '',
    monthlyCapacity:    profile?.monthlyCapacity     || '',
    liquidityPreference: profile?.liquidityPreference || '',
    investmentGoal:     profile?.investmentGoal      || '',
  });

  const [errors, setErrors]   = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Handles any field change — updates formData and calls parent onChange
  function handleFieldChange(field, value) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    onChange(updated);
    // Clear error for this field as user fixes it
    if (errors[field]) {
      setErrors((prev) => { const e = { ...prev }; delete e[field]; return e; });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateProfile(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitted(true);
    onSubmit({ ...formData, monthlyCapacity: Number(formData.monthlyCapacity) });
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>

      {/* ---- Risk Tolerance ---- */}
      <div className="form-group">
        <label className="form-label">Risk Tolerance *</label>
        <div className="radio-group">
          {[
            { value: 'conservative', label: 'Conservative', desc: 'I prioritize protecting my money', icon: '🛡️' },
            { value: 'moderate',     label: 'Moderate',     desc: 'I accept some risk for better returns', icon: '⚖️' },
            { value: 'aggressive',   label: 'Aggressive',   desc: 'I seek maximum returns and accept risk', icon: '🚀' },
          ].map(({ value, label, desc, icon }) => (
            <label
              key={value}
              className={`radio-card ${formData.riskTolerance === value ? 'radio-card--selected' : ''}`}
            >
              <input
                type="radio"
                name="riskTolerance"
                value={value}
                checked={formData.riskTolerance === value}
                onChange={() => handleFieldChange('riskTolerance', value)}
              />
              <span className="radio-card__icon">{icon}</span>
              <span className="radio-card__label">{label}</span>
              <span className="radio-card__desc">{desc}</span>
            </label>
          ))}
        </div>
        {errors.riskTolerance && <span className="form-error">{errors.riskTolerance}</span>}
      </div>

      {/* ---- Investment Horizon ---- */}
      <div className="form-group">
        <label className="form-label">Investment Horizon *</label>
        <div className="radio-group radio-group--row">
          {[
            { value: 'short',  label: 'Short Term',  sub: '1–2 years' },
            { value: 'medium', label: 'Medium Term', sub: '3–5 years' },
            { value: 'long',   label: 'Long Term',   sub: '5+ years' },
          ].map(({ value, label, sub }) => (
            <label
              key={value}
              className={`radio-pill ${formData.investmentHorizon === value ? 'radio-pill--selected' : ''}`}
            >
              <input
                type="radio"
                name="investmentHorizon"
                value={value}
                checked={formData.investmentHorizon === value}
                onChange={() => handleFieldChange('investmentHorizon', value)}
              />
              <span className="radio-pill__label">{label}</span>
              <span className="radio-pill__sub">{sub}</span>
            </label>
          ))}
        </div>
        {errors.investmentHorizon && <span className="form-error">{errors.investmentHorizon}</span>}
      </div>

      {/* ---- Monthly Investment Capacity ---- */}
      <div className="form-group">
        <label className="form-label" htmlFor="monthlyCapacity">
          Monthly Investment Capacity (PKR) *
        </label>
        <div style={{ position: 'relative' }}>
          <span style={{
            position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px'
          }}>PKR</span>
          <input
            id="monthlyCapacity"
            type="number"
            className="form-input"
            style={{ paddingLeft: '48px' }}
            value={formData.monthlyCapacity}
            min={1000}
            step={500}
            placeholder="e.g. 50000"
            onChange={(e) => handleFieldChange('monthlyCapacity', e.target.value)}
          />
        </div>
        <span className="form-hint">Products requiring more than this will be excluded from recommendations</span>
        {errors.monthlyCapacity && <span className="form-error">{errors.monthlyCapacity}</span>}
      </div>

      {/* ---- Liquidity Preference ---- */}
      <div className="form-group">
        <label className="form-label">Liquidity Preference *</label>
        <div className="radio-group radio-group--row">
          {[
            { value: 'easy',     label: 'Quick Access',    sub: 'Withdraw anytime', icon: '💧' },
            { value: 'moderate', label: 'Some Flexibility', sub: 'Moderate lock-in', icon: '🔄' },
            { value: 'locked',   label: 'Can Lock Funds',  sub: 'Long-term commit', icon: '🔒' },
          ].map(({ value, label, sub, icon }) => (
            <label
              key={value}
              className={`radio-pill ${formData.liquidityPreference === value ? 'radio-pill--selected' : ''}`}
            >
              <input
                type="radio"
                name="liquidityPreference"
                value={value}
                checked={formData.liquidityPreference === value}
                onChange={() => handleFieldChange('liquidityPreference', value)}
              />
              <span className="radio-pill__icon">{icon}</span>
              <span className="radio-pill__label">{label}</span>
              <span className="radio-pill__sub">{sub}</span>
            </label>
          ))}
        </div>
        {errors.liquidityPreference && <span className="form-error">{errors.liquidityPreference}</span>}
      </div>

      {/* ---- Investment Goal ---- */}
      <div className="form-group">
        <label className="form-label" htmlFor="investmentGoal">Investment Goal *</label>
        <select
          id="investmentGoal"
          className="form-select"
          value={formData.investmentGoal}
          onChange={(e) => handleFieldChange('investmentGoal', e.target.value)}
        >
          <option value="">-- Select your primary goal --</option>
          <option value="wealth-building">💰 Wealth Building — Grow my money over time</option>
          <option value="retirement">🏖️ Retirement Planning — Save for the long term</option>
          <option value="emergency-fund">🚨 Emergency Fund — Keep money safe and accessible</option>
          <option value="specific-purchase">🏠 Specific Purchase — Car, home, education</option>
        </select>
        {errors.investmentGoal && <span className="form-error">{errors.investmentGoal}</span>}
      </div>

      <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
        {profile ? '✓ Update My Profile' : '→ Build My Profile'}
      </button>

      {submitted && Object.keys(errors).length === 0 && (
        <div className="alert alert-success" style={{ marginTop: '12px' }}>
          Profile saved! Your recommendations are now personalized.
        </div>
      )}
    </form>
  );
}

ProfileForm.propTypes = {
  profile:  PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
};

ProfileForm.defaultProps = {
  profile: null,
};

export default ProfileForm;
