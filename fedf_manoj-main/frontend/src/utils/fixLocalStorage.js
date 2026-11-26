/**
 * Utility to fix corrupted localStorage data
 * Run this in browser console if you see unrealistic portfolio values
 */

export const fixLocalStorageData = () => {
  console.log('🔧 AGGRESSIVELY Checking localStorage for corrupted data...');
  
  let fixed = false;
  
  // Check Global Portfolio
  const globalPortfolioStr = localStorage.getItem('globalPortfolio');
  if (globalPortfolioStr) {
    try {
      const globalPortfolio = JSON.parse(globalPortfolioStr);
      console.log('📊 Original Global Portfolio:', globalPortfolio);
      
      globalPortfolio.forEach((holding, index) => {
        // VERY AGGRESSIVE FIX: If quantity > 100, reset to 1
        if (holding.quantity > 100) {
          console.error(`❌ CORRUPTED: ${holding.symbol} quantity=${holding.quantity} → RESETTING TO 1`);
          holding.quantity = 1;
          fixed = true;
        }
        
        // Reset unreasonably large buy prices
        if (holding.buyPrice > 50000) {
          console.error(`❌ CORRUPTED: ${holding.symbol} buyPrice=${holding.buyPrice} → RESETTING TO 100`);
          holding.buyPrice = 100;
          fixed = true;
        }
      });
      
      if (fixed) {
        console.log('✅ UPDATING globalPortfolio in localStorage');
        localStorage.setItem('globalPortfolio', JSON.stringify(globalPortfolio));
        console.log('✅ Updated data:', globalPortfolio);
      }
    } catch (e) {
      console.error('Error fixing global portfolio:', e);
    }
  }
  
  // Check Indian Portfolio
  const indianPortfolioStr = localStorage.getItem('indianPortfolio');
  if (indianPortfolioStr) {
    try {
      const indianPortfolio = JSON.parse(indianPortfolioStr);
      console.log('📊 Original Indian Portfolio:', indianPortfolio);
      
      indianPortfolio.forEach((holding, index) => {
        // VERY AGGRESSIVE FIX: If quantity > 100, reset to 1
        if (holding.quantity > 100) {
          console.error(`❌ CORRUPTED: ${holding.symbol} quantity=${holding.quantity} → RESETTING TO 1`);
          holding.quantity = 1;
          fixed = true;
        }
        
        // Reset unreasonably large buy prices
        if (holding.buyPrice > 50000) {
          console.error(`❌ CORRUPTED: ${holding.symbol} buyPrice=${holding.buyPrice} → RESETTING TO 100`);
          holding.buyPrice = 100;
          fixed = true;
        }
      });
      
      if (fixed) {
        console.log('✅ UPDATING indianPortfolio in localStorage');
        localStorage.setItem('indianPortfolio', JSON.stringify(indianPortfolio));
        console.log('✅ Updated data:', indianPortfolio);
      }
    } catch (e) {
      console.error('Error fixing indian portfolio:', e);
    }
  }
  
  if (fixed) {
    console.log('🔄 FIXED CORRUPTED DATA! Refresh your page to see changes.');
    // Force reload
    window.location.reload();
  } else {
    console.log('✅ No corrupted data found');
  }
};

// Also add it to window for easy access
if (typeof window !== 'undefined') {
  window.fixLocalStorageData = fixLocalStorageData;
}

