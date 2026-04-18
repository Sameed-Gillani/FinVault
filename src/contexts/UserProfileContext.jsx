/* ============================================================
   contexts/UserProfileContext.js
   
   Global state for the user's financial profile.
   Profile influences recommendations, filtering defaults,
   and what the platform shows.
   ============================================================ */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getRecommendations, isProfileComplete } from '../utils/recommendationEngine';

export const UserProfileContext = createContext(null);

export function useUserProfile() {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error('useUserProfile must be used inside UserProfileProvider');
  return ctx;
}

export function UserProfileProvider({ children }) {
  // Load from localStorage on startup (persistence bonus feature)
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('finvault_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Whenever profile changes, save it to localStorage automatically
  useEffect(() => {
    if (profile) {
      localStorage.setItem('finvault_profile', JSON.stringify(profile));
    }
  }, [profile]);

  /**
   * Saves a new profile or updates the existing one.
   * @param {Object} newProfile
   */
  function updateProfile(newProfile) {
    setProfile(newProfile);
  }

  /**
   * Clears the profile (used for "Edit Profile" reset)
   */
  function clearProfile() {
    setProfile(null);
    localStorage.removeItem('finvault_profile');
  }

  /**
   * Returns recommended products for this user's profile.
   * Delegates to the recommendation engine utility.
   * 
   * @param {Array} products - Full product list
   * @returns {Array} Filtered + sorted suitable products
   */
  function getProfileRecommendations(products) {
    return getRecommendations(products, profile);
  }

  /**
   * Returns true if all profile fields are filled in.
   */
  function profileIsComplete() {
    return isProfileComplete(profile);
  }

  const value = {
    profile,
    updateProfile,
    clearProfile,
    getProfileRecommendations,
    profileIsComplete,
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}
