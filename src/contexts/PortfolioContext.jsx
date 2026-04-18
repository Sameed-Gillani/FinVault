/* ============================================================
   contexts/PortfolioContext.js
   
   Global state for the user's portfolio.
   Wraps the entire app so any component can access portfolio
   data without prop drilling.
   ============================================================ */

import React, { createContext, useContext, useState } from 'react';
import {
  calcTotalInvested,
  calcWeightedReturn,
  calcRiskDistribution,
  calcCategoryDistribution,
  calcDiversificationScore,
  getPortfolioWarning,
} from '../utils/portfolioCalculations';

// Create the context object (empty by default)
export const PortfolioContext = createContext(null);

/**
 * Custom hook so components can do:
 *   const { portfolio, addToPortfolio } = usePortfolio();
 * Instead of: useContext(PortfolioContext)
 */
export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}

/**
 * PortfolioProvider wraps the app and provides portfolio state
 * to all children through context.
 */
export function PortfolioProvider({ children }) {
  // The portfolio state holds items and computed stats
  const [portfolio, setPortfolio] = useState({
    items: [],              // Array of { ...product, allocatedAmount }
    totalInvested: 0,
    weightedReturn: 0,
    riskDistribution: { low: 0, medium: 0, high: 0 },
    categoryDistribution: {},
    diversificationScore: 0,
    warning: null,
  });

  /**
   * Recomputes all portfolio statistics after any change.
   * Called internally after add/remove/update.
   */
  function recalcStats(items) {
    const total    = calcTotalInvested(items);
    const weighted = calcWeightedReturn(items, total);
    const riskDist = calcRiskDistribution(items, total);
    const catDist  = calcCategoryDistribution(items, total);
    const divScore = calcDiversificationScore(items, total);
    const warning  = getPortfolioWarning(riskDist);

    return {
      items,
      totalInvested:         total,
      weightedReturn:        weighted,
      riskDistribution:      riskDist,
      categoryDistribution:  catDist,
      diversificationScore:  divScore,
      warning,
    };
  }

  /**
   * Adds a product to the portfolio.
   * If already in portfolio, does nothing (user must edit amount).
   * Default allocation = product's minimum investment.
   * 
   * @param {Object} product - The financial product to add
   * @param {number} amount - How much PKR to allocate (optional)
   */
  function addToPortfolio(product, amount) {
    setPortfolio((prev) => {
      // Don't add duplicates
      const alreadyIn = prev.items.some((item) => item.id === product.id);
      if (alreadyIn) return prev;

      const allocatedAmount = amount || product.minInvestment;
      const newItems = [...prev.items, { ...product, allocatedAmount }];
      return recalcStats(newItems);
    });
  }

  /**
   * Removes a product from the portfolio by its id.
   * 
   * @param {string|number} productId
   */
  function removeFromPortfolio(productId) {
    setPortfolio((prev) => {
      const newItems = prev.items.filter((item) => item.id !== productId);
      return recalcStats(newItems);
    });
  }

  /**
   * Updates the PKR allocation for an existing portfolio item.
   * 
   * @param {string|number} productId
   * @param {number} newAmount - New PKR amount
   */
  function updateAllocation(productId, newAmount) {
    setPortfolio((prev) => {
      const newItems = prev.items.map((item) =>
        item.id === productId
          ? { ...item, allocatedAmount: Number(newAmount) }
          : item
      );
      return recalcStats(newItems);
    });
  }

  /**
   * Checks if a given product is already in the portfolio.
   * Used by ProductCard to show "Added ✓" state.
   */
  function isInPortfolio(productId) {
    return portfolio.items.some((item) => item.id === productId);
  }

  // The value object is what all consuming components receive
  const value = {
    portfolio,
    addToPortfolio,
    removeFromPortfolio,
    updateAllocation,
    isInPortfolio,
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}
