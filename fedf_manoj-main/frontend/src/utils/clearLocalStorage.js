/**
 * Clear all portfolio data from localStorage
 */
export const clearAllPortfolioData = () => {
  console.log('🧹 Clearing all portfolio data from localStorage...');
  
  // Remove global portfolio
  localStorage.removeItem('globalPortfolio');
  console.log('✅ Removed globalPortfolio');
  
  // Remove indian portfolio
  localStorage.removeItem('indianPortfolio');
  console.log('✅ Removed indianPortfolio');
  
  // Remove any other portfolio-related data
  localStorage.removeItem('portfolioData');
  localStorage.removeItem('holdings');
  
  console.log('✅ All portfolio data cleared!');
  console.log('Please refresh the page to see changes.');
  
  // Reload the page
  window.location.reload();
};

// Make it available globally
if (typeof window !== 'undefined') {
  window.clearAllPortfolioData = clearAllPortfolioData;
}

