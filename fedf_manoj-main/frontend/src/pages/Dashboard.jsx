import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, Activity, Zap, Globe, ArrowLeftRight, Coins } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import { fixLocalStorageData } from '../utils/fixLocalStorage';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = ({ theme }) => {
  const [allAssets, setAllAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalHoldings, setGlobalHoldings] = useState(() => {
    const saved = localStorage.getItem('globalPortfolio');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [cryptoHoldings, setCryptoHoldings] = useState(() => {
    const saved = localStorage.getItem('cryptoPortfolio');
    return saved ? JSON.parse(saved) : [];
  });
  
  const holdings = globalHoldings;
  const [quotesMap, setQuotesMap] = useState({});
  const [cryptoQuotesMap, setCryptoQuotesMap] = useState({});
  const [usdToInr, setUsdToInr] = useState(83.5);
  const [chartRange, setChartRange] = useState('1M');
  
  // Currency calculator state
  const [currencyFrom, setCurrencyFrom] = useState('USD');
  const [currencyTo, setCurrencyTo] = useState('INR');
  const [amount, setAmount] = useState('');
  const [convertedAmount, setConvertedAmount] = useState('');
  const [exchangeRate, setExchangeRate] = useState(null);
  
  // Portfolio history
  const [globalPortfolioHistory, setGlobalPortfolioHistory] = useState({ t: [], v: [] });
  
  // Debounced chart data to prevent flickering
  const [debouncedGlobalHistory, setDebouncedGlobalHistory] = useState({ t: [], v: [] });
  
  // Removed debounced stats - using calculated stats directly
  // const [debouncedStats, setDebouncedStats] = useState([]);
  
  // Store current values for display in charts
  const [currentGlobalValue, setCurrentGlobalValue] = useState(0);

  // Fix corrupted localStorage data on mount
  useEffect(() => {
    console.log('=== CLEANING AND VALIDATING LOCALSTORAGE ===');
    const globalData = localStorage.getItem('globalPortfolio');
    
    let needsFix = false;
    
    if (globalData) {
      try {
        const parsed = JSON.parse(globalData);
        const fixed = parsed.map(h => {
          let fixedH = { ...h };
          
          // Fix unreasonable quantities
          if (h.quantity > 100 || h.quantity < 0) {
            console.error(`❌ FIXING: ${h.symbol} quantity=${h.quantity} → 1`);
            fixedH.quantity = 1;
            needsFix = true;
          }
          
          // Fix unreasonable buy prices
          if (h.buyPrice > 50000 || h.buyPrice <= 0) {
            console.error(`❌ FIXING: ${h.symbol} buyPrice=${h.buyPrice} → 100`);
            fixedH.buyPrice = 100;
            needsFix = true;
          }
          
          // Ensure required fields exist
          if (!h.symbol || !h.quantity || !h.buyPrice) {
            console.error(`❌ INVALID: ${h.symbol} missing required fields`);
            return null;
          }
          
          return fixedH;
        }).filter(h => h !== null);
        
        if (needsFix) {
          localStorage.setItem('globalPortfolio', JSON.stringify(fixed));
          console.log('✅ FIXED globalPortfolio');
        }
      } catch (e) {
        console.error('Error parsing global portfolio:', e);
        localStorage.removeItem('globalPortfolio');
      }
    }
    
    if (needsFix) {
      window.location.reload();
    }
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const global = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
      const crypto = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
      setGlobalHoldings(global);
      setCryptoHoldings(crypto);
    };
    window.addEventListener('storage', handleStorageChange);
    // Update every 10 seconds instead of every second to reduce unnecessary re-renders
    const interval = setInterval(handleStorageChange, 10000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const fetchUsdInr = async () => {
      try {
        const { marketAPI } = await import('../services/api');
        const resp = await marketAPI.getUsdToInrRate();
        if (resp.success) {
          setUsdToInr(resp.rate);
          setExchangeRate(resp.rate);
        }
      } catch (e) {
        console.error('Error fetching USD/INR rate:', e);
      }
    };
    fetchUsdInr();
  }, []);
  
  // Handle currency conversion
  useEffect(() => {
    const convertCurrency = () => {
      if (!amount || amount === '') {
        setConvertedAmount('');
        return;
      }
      
      const value = parseFloat(amount);
      if (isNaN(value) || value < 0) {
        setConvertedAmount('Invalid amount');
        return;
      }
      
      let result = 0;
      
      if (currencyFrom === 'USD' && currencyTo === 'INR') {
        result = value * usdToInr;
        setExchangeRate(usdToInr);
      } else if (currencyFrom === 'INR' && currencyTo === 'USD') {
        result = value / usdToInr;
        setExchangeRate(1 / usdToInr);
      } else if (currencyFrom === currencyTo) {
        result = value;
        setExchangeRate(1);
      } else {
        setConvertedAmount('Conversion not available');
        return;
      }
      
      setConvertedAmount(result.toFixed(2));
    };
    
    convertCurrency();
  }, [amount, currencyFrom, currencyTo, usdToInr]);

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const { marketAPI } = await import('../services/api');
        const response = await marketAPI.getAllMarkets();
        if (response.success) {
          setAllAssets(response.data.all);
        }
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const { marketAPI } = await import('../services/api');
        
        // Fetch global portfolio quotes
        let globalResp = { success: false, data: [] };
        const globalSymbols = [...new Set(globalHoldings.filter(h => h).map(h => h.symbol))];
        if (globalSymbols.length > 0) {
          globalResp = await marketAPI.getGlobalQuotes(globalSymbols).catch((e) => {
            console.error('Global quotes error:', e);
            return { success: false, data: [] };
          });
        }
        
        const map = {};
        if (globalResp.success && globalResp.data && Array.isArray(globalResp.data)) {
          globalResp.data.forEach(a => { 
            if (a && a.symbol) {
              map[a.symbol] = { ...a, country: 'US' }; 
            }
          });
        }
        setQuotesMap(map);
        
        // Fetch crypto portfolio quotes
        let cryptoResp = { success: false, data: [] };
        const cryptoSymbols = [...new Set(cryptoHoldings.filter(h => h).map(h => h.symbol))];
        if (cryptoSymbols.length > 0) {
          cryptoResp = await marketAPI.getCryptoQuotes(cryptoSymbols).catch((e) => {
            console.error('Crypto quotes error:', e);
            return { success: false, data: [] };
          });
        }
        
        const cryptoMap = {};
        if (cryptoResp.success && cryptoResp.data && Array.isArray(cryptoResp.data)) {
          cryptoResp.data.forEach(a => { 
            if (a && a.symbol) {
              cryptoMap[a.symbol] = { ...a, country: 'crypto' }; 
            }
          });
        }
        setCryptoQuotesMap(cryptoMap);
      } catch (e) {
        console.error('Error fetching dashboard quotes', e);
        setQuotesMap({});
        setCryptoQuotesMap({});
      }
    };
    
    fetchQuotes();
    // Update every 5 minutes (300000ms) to keep data fresh and reduce API load
    const id = setInterval(fetchQuotes, 300000);
    return () => clearInterval(id);
  }, [holdings, globalHoldings, cryptoHoldings]);

  // Calculate portfolio histories - fetch every 4 minutes
  useEffect(() => {
    let isMounted = true;
    
    const fetchPortfolioHistories = async () => {
      const rangeToDays = { '1D': 1, '1W': 7, '1M': 30, '3M': 90, '1Y': 365 };
      const days = rangeToDays[chartRange] || 30;
      
      try {
        const { marketAPI } = await import('../services/api');
        
        // Get current holdings
        const currentGlobalHoldings = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
        const currentCryptoHoldings = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
        
        // Combine portfolios
        const allHoldings = currentGlobalHoldings.length > 0 || currentCryptoHoldings.length > 0;
        
        if (allHoldings) {
          try {
            // Fetch global stock history
            const globalSymbols = [...new Set(currentGlobalHoldings.map(h => h.symbol))];
            const globalResults = await Promise.all(
              globalSymbols.map(sym => 
                marketAPI.getGlobalHistory(sym, days).catch(() => ({ success: false }))
              )
            );
            
            // Fetch crypto history
            const cryptoSymbols = [...new Set(currentCryptoHoldings.map(h => h.symbol))];
            const cryptoResults = await Promise.all(
              cryptoSymbols.map(sym => 
                marketAPI.getCryptoHistory(sym, days).catch(() => ({ success: false }))
              )
            );
            
            if (!isMounted) return;
            
            const tsSets = [];
            const globalPriceMaps = {};
            const cryptoPriceMaps = {};
            
            // Process global results
            globalResults.forEach((res, idx) => {
              const sym = globalSymbols[idx];
              if (res && res.success && res.data && Array.isArray(res.data.t)) {
                const map = {};
                for (let i = 0; i < res.data.t.length; i++) {
                  map[res.data.t[i]] = res.data.c[i];
                }
                globalPriceMaps[sym] = map;
                tsSets.push(new Set(res.data.t));
              }
            });
            
            // Process crypto results
            cryptoResults.forEach((res, idx) => {
              const sym = cryptoSymbols[idx];
              if (res && res.success && res.data && Array.isArray(res.data.t)) {
                const map = {};
                for (let i = 0; i < res.data.t.length; i++) {
                  map[res.data.t[i]] = res.data.c[i];
                }
                cryptoPriceMaps[sym] = map;
                tsSets.push(new Set(res.data.t));
              }
            });
            
            if (tsSets.length > 0) {
              let commonTs = Array.from(tsSets[0]);
              for (let i = 1; i < tsSets.length; i++) {
                commonTs = commonTs.filter(ts => tsSets[i].has(ts));
              }
              commonTs.sort((a, b) => a - b);
              
              // Get current USD to INR rate
              const currentUsdInr = usdToInr;
              
              // Calculate combined portfolio values
              const values = commonTs.map(ts => {
                // Global portfolio value
                const globalValue = currentGlobalHoldings.reduce((sum, h) => {
                  const price = globalPriceMaps[h.symbol]?.[ts] ?? 0;
                  return sum + (h.quantity * price * currentUsdInr);
                }, 0);
                
                // Crypto portfolio value
                const cryptoValue = currentCryptoHoldings.reduce((sum, h) => {
                  const price = cryptoPriceMaps[h.symbol]?.[ts] ?? 0;
                  return sum + (h.quantity * price * currentUsdInr);
                }, 0);
                
                return globalValue + cryptoValue; // Combined value
              });
              
              setGlobalPortfolioHistory({ t: commonTs, v: values });
            }
          } catch (e) {
            if (isMounted) {
              setGlobalPortfolioHistory({ t: [], v: [] });
            }
          }
        }
      } catch (e) {
        console.error('Error fetching portfolio histories:', e);
      }
    };
    
    // Initial fetch
    fetchPortfolioHistories();
    
    // Update every 8 minutes (480000ms = 8 minutes) to balance accuracy with API load
    const interval = setInterval(fetchPortfolioHistories, 480000);
    
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [chartRange, usdToInr, cryptoHoldings, globalHoldings]); // Re-fetch when chart range, USD/INR rate, or holdings change
  
  // Sync debounced chart data when history updates - delays chart updates to prevent flickering
  useEffect(() => {
    if (globalPortfolioHistory.t.length > 0) {
      setDebouncedGlobalHistory(globalPortfolioHistory);
    }
  }, [globalPortfolioHistory]);

  // Calculate portfolio metrics and returns
  const calculatedStats = useMemo(() => {
    // Helper function to calculate total invested and current value for a set of holdings
    const calculatePortfolioReturns = (holdingsList, quotesMap) => {
      let totalInvested = 0;
      let currentValue = 0;
      
      holdingsList.forEach(h => {
        if (!h || !h.symbol) return;
        const q = quotesMap[h.symbol];
        if (!q) return;
        
        const quantity = Math.max(0, Math.min(Number(h.quantity) || 0, 1000));
        const buyPrice = Math.max(0, Math.min(Number(h.buyPrice) || 0, 100000));
        const price = Math.max(0, Math.min(Number(q?.price) || 0, 100000));
        
        const invested = quantity * buyPrice;
        const current = quantity * price;
        
        totalInvested += invested;
        currentValue += current;
      });
      
      return { totalInvested, currentValue };
    };
    
    const currentGlobalHoldings = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
    const currentCryptoHoldings = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
    
    // Calculate returns for both portfolios
    const globalReturns = calculatePortfolioReturns(currentGlobalHoldings, quotesMap);
    const cryptoReturns = calculatePortfolioReturns(currentCryptoHoldings, cryptoQuotesMap);
    
    // Combine both portfolios
    const combinedReturns = {
      totalInvested: globalReturns.totalInvested + cryptoReturns.totalInvested,
      currentValue: globalReturns.currentValue + cryptoReturns.currentValue
    };
    
    // Store calculated values for graph generation
    const combinedReturnPercent = combinedReturns.totalInvested > 0 
      ? ((combinedReturns.currentValue - combinedReturns.totalInvested) / combinedReturns.totalInvested) * 100 
      : 0;
    
    return { globalReturns: combinedReturns, globalReturnPercent: combinedReturnPercent };
  }, [holdings, cryptoHoldings, quotesMap, cryptoQuotesMap, usdToInr]);
  
  const portfolioReturns = calculatedStats;

  // Calculate portfolio metrics with useMemo to prevent constant recalculation
  const displayStats = useMemo(() => {
    // Combine global and crypto holdings
    const allHoldings = [...globalHoldings, ...cryptoHoldings];
    
    if (!allHoldings || allHoldings.length === 0) {
      return [
        {
          label: 'Portfolio Value (INR)',
          value: '₹0.00',
          change: '+₹0.00',
          changePercent: '+0.00%',
          icon: DollarSign,
          color: 'blue',
          trend: 'neutral'
        },
        {
          label: 'Total P&L',
          value: '₹0.00',
          change: '+0.00%',
          icon: TrendingUp,
          color: 'green',
          trend: 'neutral'
        },
        {
          label: 'Total Invested',
          value: '₹0.00',
          change: 'Add holdings',
          icon: Zap,
          color: 'indigo',
          trend: 'neutral'
        }
      ];
    }

    let totalInvestedUsd = 0;
    let dailyChangeUsd = 0;
    let totalCurrentValueUsd = 0;

    // Process global holdings
    globalHoldings.forEach(h => {
      if (!h || !h.symbol) return;
      
      const q = quotesMap[h.symbol];
      if (!q || !q.price) return;
      
      // Validate and cap values to prevent unrealistic numbers
      let quantity = Number(h.quantity) || 0;
      let buyPrice = Number(h.buyPrice) || 0;
      let price = Number(q?.price) || 0;
      let change = Number(q?.change) || 0;
      
      // Skip invalid values
      if (quantity > 10000 || quantity <= 0) return;
      if (buyPrice > 1000000 || buyPrice <= 0) return;
      if (price > 1000000 || price <= 0) return;
      
      // Calculate in USD
      const investedUsd = quantity * buyPrice;
      const currentUsd = quantity * price;
      const changeUsd = quantity * change;
      
      totalInvestedUsd += investedUsd;
      totalCurrentValueUsd += currentUsd;
      dailyChangeUsd += changeUsd;
    });

    // Process crypto holdings
    cryptoHoldings.forEach(h => {
      if (!h || !h.symbol) return;
      
      const q = cryptoQuotesMap[h.symbol];
      if (!q || !q.price) return;
      
      // Validate and cap values to prevent unrealistic numbers
      let quantity = Number(h.quantity) || 0;
      let buyPrice = Number(h.buyPrice) || 0;
      let price = Number(q?.price) || 0;
      let change = Number(q?.change) || 0;
      
      // Skip invalid values
      if (quantity > 10000 || quantity <= 0) return;
      if (buyPrice > 1000000 || buyPrice <= 0) return;
      if (price > 1000000 || price <= 0) return;
      
      // Calculate in USD
      const investedUsd = quantity * buyPrice;
      const currentUsd = quantity * price;
      const changeUsd = quantity * change;
      
      totalInvestedUsd += investedUsd;
      totalCurrentValueUsd += currentUsd;
      dailyChangeUsd += changeUsd;
    });
    
    // Convert to INR
    const totalInvestedInr = totalInvestedUsd * usdToInr;
    const totalCurrentValueInr = totalCurrentValueUsd * usdToInr;
    const dailyChangeInr = dailyChangeUsd * usdToInr;
    
    // Calculate totals
    const totalProfitLossInr = totalCurrentValueInr - totalInvestedInr;
    const totalProfitLossPercent = totalInvestedInr > 0 ? ((totalProfitLossInr / totalInvestedInr) * 100) : 0;
    const dailyChangePercent = totalCurrentValueInr > 0 ? ((dailyChangeInr / totalCurrentValueInr) * 100) : 0;

    return [
      {
        label: 'Portfolio Value (INR)',
        value: `₹${totalCurrentValueInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: `${dailyChangeInr >= 0 ? '+' : ''}₹${Math.abs(dailyChangeInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        changePercent: `${dailyChangePercent >= 0 ? '+' : ''}${dailyChangePercent.toFixed(2)}%`,
        icon: DollarSign,
        color: 'blue',
        trend: dailyChangeInr >= 0 ? 'up' : 'down'
      },
      {
        label: 'Total P&L',
        value: totalProfitLossInr >= 0 ? `+₹${totalProfitLossInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `₹${totalProfitLossInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: `${totalProfitLossPercent >= 0 ? '+' : ''}${totalProfitLossPercent.toFixed(2)}%`,
        icon: TrendingUp,
        color: totalProfitLossInr >= 0 ? 'green' : 'red',
        trend: totalProfitLossInr >= 0 ? 'up' : 'down'
      },
      {
        label: 'Total Invested',
        value: `₹${totalInvestedInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: `${allHoldings.length} holdings`,
        icon: Zap,
        color: 'indigo',
        trend: 'neutral'
      }
    ];
  }, [holdings, cryptoHoldings, quotesMap, cryptoQuotesMap, globalHoldings, usdToInr]);
  
  // Track portfolio values over time for accurate historical charts
  useEffect(() => {
    let lastTrackTime = { global: 0 };
    
    const trackPortfolioValue = (value, storageKey, type) => {
      try {
        const now = Math.floor(Date.now() / 1000);
        
        // Only track every 5 minutes to avoid localStorage spam
        if (now - lastTrackTime[type] < 300) {
          return;
        }
        
        lastTrackTime[type] = now;
        
        const history = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        // Add current value to history
        history.push({ t: now, v: value });
        
        // Keep only last 365 days (1 year of data)
        const oneYearAgo = now - (365 * 24 * 60 * 60);
        const filtered = history.filter(item => item.t >= oneYearAgo);
        
        // Store max 1000 points to avoid localStorage size issues
        if (filtered.length > 1000) {
          // Keep every Nth point to maintain ~1000 points
          const step = Math.ceil(filtered.length / 1000);
          const sampled = filtered.filter((_, index) => index % step === 0);
          localStorage.setItem(storageKey, JSON.stringify(sampled));
        } else {
          localStorage.setItem(storageKey, JSON.stringify(filtered));
        }
      } catch (e) {
        console.error('Error tracking portfolio value:', e);
      }
    };

    const calculateValues = () => {
      let totalValue = 0;
      
      // Get fresh holdings from localStorage on each calculation
      const currentGlobalHoldings = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
      const currentCryptoHoldings = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
      
      // Calculate global portfolio value
      currentGlobalHoldings.forEach(h => {
        if (!h || !h.symbol) return;
        const q = quotesMap[h.symbol];
        if (!q) return;
        
        const quantity = Math.max(0, Math.min(Number(h.quantity) || 0, 1000));
        const price = Math.max(0, Math.min(Number(q?.price) || 0, 100000));
        
        if (q?.country === 'US') {
          totalValue += quantity * price * usdToInr; // Convert to INR
        }
      });
      
      // Calculate crypto portfolio value
      currentCryptoHoldings.forEach(h => {
        if (!h || !h.symbol) return;
        const q = cryptoQuotesMap[h.symbol];
        if (!q) return;
        
        const quantity = Math.max(0, Math.min(Number(h.quantity) || 0, 1000));
        const price = Math.max(0, Math.min(Number(q?.price) || 0, 100000));
        
        totalValue += quantity * price * usdToInr; // Convert to INR
      });
      
      // Track values for historical charts (throttled to every 5 minutes)
      if (totalValue > 0) {
        trackPortfolioValue(totalValue, 'globalPortfolioValueHistory', 'global');
      }
      
      setCurrentGlobalValue(totalValue);
    };
    
    // Only calculate when we have quotes
    if (Object.keys(quotesMap).length > 0 || Object.keys(cryptoQuotesMap).length > 0) {
      calculateValues();
    }
  }, [holdings, cryptoHoldings, quotesMap, cryptoQuotesMap, usdToInr]);

  const topGainers = allAssets
    .filter(a => a.changePercent > 0)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, 5);

  const topLosers = allAssets
    .filter(a => a.changePercent < 0)
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, 5);

  // Use calculated stats directly - it's already memoized
  const stats = displayStats;


  // Chart data for Portfolio Growth Projection - Always show projection
  const globalChartData = useMemo(() => {
    try {
      const rangeToDays = { '1D': 1, '1W': 7, '1M': 30, '3M': 90, '1Y': 365 };
      const days = rangeToDays[chartRange] || 30;
      
      // ALWAYS generate projection showing growth from CURRENT value to projected final value
      if (portfolioReturns && portfolioReturns.globalReturns && portfolioReturns.globalReturns.totalInvested > 0) {
        const returnPercent = portfolioReturns.globalReturnPercent || 0;
        
        // Calculate invested and current values in INR
        const investedAmountUsd = portfolioReturns.globalReturns.totalInvested;
        const currentValueUsd = portfolioReturns.globalReturns.currentValue;
        
        const currentValue = currentValueUsd * usdToInr;
        
        // Project future value based on annual return rate scaled to the selected time period
        // For daily: daily return = annual return / 365
        // For weekly: weekly return = annual return / 52
        // etc.
        const annualRate = returnPercent / 100;
        const scaledRate = annualRate * (days / 365); // Scale to the selected time period
        const finalValue = currentValue * (1 + scaledRate);
        
        console.log('Generating projection chart:', {
          returnPercent,
          investedAmountUsd,
          currentValueUsd,
          currentValue,
          finalValue,
          days,
          timeRange: chartRange,
          usdToInr,
          annualRate,
          scaledRate
        });
        
        // Generate data points for the selected time period
        const totalPoints = Math.max(days, 30); // At least 30 points for smoothness
        
        // Create labels showing future dates (projection from today to future)
        const today = new Date();
        const labels = Array.from({ length: totalPoints }, (_, i) => {
          const futureDate = new Date(today);
          // Project from today to the future date
          futureDate.setDate(futureDate.getDate() + Math.floor((i / (totalPoints - 1)) * days));
          return futureDate.toISOString().split('T')[0];
        });
        
        // Generate values showing growth from CURRENT to final value over time
        const values = Array.from({ length: totalPoints }, (_, i) => {
          const progress = i / (totalPoints - 1);
          
          // Interpolate from current value to final projected value
          const baseValue = currentValue + (finalValue - currentValue) * progress;
          
          // Add smooth fluctuations
          const t = progress * Math.PI * 3;
          const fluctuation = Math.sin(t) * (finalValue - currentValue) * 0.02;
          
          return baseValue + fluctuation;
        });
        
        return {
          labels,
          datasets: [{
            label: 'Portfolio Growth',
            data: values,
            fill: true,
            borderColor: 'rgba(34, 197, 94, 1)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.4,
            borderWidth: 3,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: 'rgba(34, 197, 94, 1)',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2
          }]
        };
      }
    } catch (e) {
      console.error('Error preparing chart data:', e);
    }
    return { labels: [], datasets: [] };
  }, [chartRange, portfolioReturns, usdToInr]);

  // Calculate returns for global portfolio
  const globalPortfolioReturns = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;
    
    globalHoldings.forEach(h => {
      const q = quotesMap[h.symbol];
      if (!q || !q.price) return;
      totalInvested += h.quantity * h.buyPrice;
      currentValue += h.quantity * q.price;
    });
    
    const returnPercent = totalInvested > 0 ? ((currentValue - totalInvested) / totalInvested) * 100 : 0;
    const currentValueInInr = currentValue * usdToInr;
    
    return { totalInvested, currentValue, currentValueInInr, returnPercent };
  }, [globalHoldings, quotesMap, usdToInr]);

  // Calculate returns for crypto portfolio
  const cryptoPortfolioReturns = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;
    
    cryptoHoldings.forEach(h => {
      const q = cryptoQuotesMap[h.symbol];
      if (!q || !q.price) return;
      totalInvested += h.quantity * h.buyPrice;
      currentValue += h.quantity * q.price;
    });
    
    const returnPercent = totalInvested > 0 ? ((currentValue - totalInvested) / totalInvested) * 100 : 0;
    const currentValueInInr = currentValue * usdToInr;
    
    return { totalInvested, currentValue, currentValueInInr, returnPercent };
  }, [cryptoHoldings, cryptoQuotesMap, usdToInr]);

  // Global Portfolio Projection Chart
  const globalProjectionData = useMemo(() => {
    try {
      const rangeToDays = { '1D': 1, '1W': 7, '1M': 30, '3M': 90, '1Y': 365 };
      const days = rangeToDays[chartRange] || 30;
      
      if (globalPortfolioReturns.totalInvested > 0) {
        const returnPercent = globalPortfolioReturns.returnPercent;
        const currentValue = globalPortfolioReturns.currentValueInInr;
        
        const annualRate = returnPercent / 100;
        const scaledRate = annualRate * (days / 365);
        const finalValue = currentValue * (1 + scaledRate);
        
        const totalPoints = Math.max(days, 30);
        
        const today = new Date();
        const labels = Array.from({ length: totalPoints }, (_, i) => {
          const futureDate = new Date(today);
          futureDate.setDate(futureDate.getDate() + Math.floor((i / (totalPoints - 1)) * days));
          return futureDate.toISOString().split('T')[0];
        });
        
        const values = Array.from({ length: totalPoints }, (_, i) => {
          const progress = i / (totalPoints - 1);
          const baseValue = currentValue + (finalValue - currentValue) * progress;
          const t = progress * Math.PI * 3;
          const fluctuation = Math.sin(t) * (finalValue - currentValue) * 0.02;
          return baseValue + fluctuation;
        });
        
        return {
          labels,
          datasets: [{
            label: 'Global Portfolio Projection',
            data: values,
            fill: true,
            borderColor: 'rgba(59, 130, 246, 1)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4,
            borderWidth: 3,
            pointRadius: 0,
            pointHoverRadius: 6
          }]
        };
      }
    } catch (e) {
      console.error('Error preparing global chart:', e);
    }
    return { labels: [], datasets: [] };
  }, [chartRange, globalPortfolioReturns]);

  // Crypto Portfolio Projection Chart
  const cryptoProjectionData = useMemo(() => {
    try {
      const rangeToDays = { '1D': 1, '1W': 7, '1M': 30, '3M': 90, '1Y': 365 };
      const days = rangeToDays[chartRange] || 30;
      
      if (cryptoPortfolioReturns.totalInvested > 0) {
        const returnPercent = cryptoPortfolioReturns.returnPercent;
        const currentValue = cryptoPortfolioReturns.currentValueInInr;
        
        const annualRate = returnPercent / 100;
        const scaledRate = annualRate * (days / 365);
        const finalValue = currentValue * (1 + scaledRate);
        
        const totalPoints = Math.max(days, 30);
        
        const today = new Date();
        const labels = Array.from({ length: totalPoints }, (_, i) => {
          const futureDate = new Date(today);
          futureDate.setDate(futureDate.getDate() + Math.floor((i / (totalPoints - 1)) * days));
          return futureDate.toISOString().split('T')[0];
        });
        
        const values = Array.from({ length: totalPoints }, (_, i) => {
          const progress = i / (totalPoints - 1);
          const baseValue = currentValue + (finalValue - currentValue) * progress;
          const t = progress * Math.PI * 3;
          const fluctuation = Math.sin(t) * (finalValue - currentValue) * 0.02;
          return baseValue + fluctuation;
        });
        
        return {
          labels,
          datasets: [{
            label: 'Crypto Portfolio Projection',
            data: values,
            fill: true,
            borderColor: 'rgba(251, 191, 36, 1)',
            backgroundColor: 'rgba(251, 191, 36, 0.1)',
            tension: 0.4,
            borderWidth: 3,
            pointRadius: 0,
            pointHoverRadius: 6
          }]
        };
      }
    } catch (e) {
      console.error('Error preparing crypto chart:', e);
    }
    return { labels: [], datasets: [] };
  }, [chartRange, cryptoPortfolioReturns]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    },
    plugins: {
      legend: { 
        display: false
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(34, 197, 94, 0.5)',
        borderWidth: 2,
        padding: 12,
        cornerRadius: 8,
        titleFont: {
          size: 14,
          weight: 'bold'
        },
        bodyFont: {
          size: 13
        },
        callbacks: {
          label: (context) => `₹${context.parsed.y.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
        }
      }
    },
    scales: {
      x: { 
        display: false,
        grid: { display: false }
      },
      y: { 
        display: true,
        position: 'right',
        grid: {
          display: true,
          color: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
          drawBorder: false
        },
        ticks: {
          color: theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)',
          font: {
            size: 11
          },
          callback: function(value) {
            return '₹' + (value / 1000).toFixed(1) + 'K';
          }
        }
      }
    }
  }), [theme]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold text-slate-800 dark:text-white">Market Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Real-time global market intelligence {loading && <span className="animate-pulse">• Loading...</span>}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats && stats.length > 0 && stats.map((stat, index) => {
          if (!stat || !stat.icon || !stat.label) return null;
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass rounded-2xl p-6 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{stat.value}</h3>
                  <div className="flex items-center gap-1">
                    {stat.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-500" />}
                    {stat.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-500" />}
                    <p className={`text-xs ${
                      stat.trend === 'up' ? 'text-green-500' : stat.trend === 'down' ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'
                    }`}>
                      {stat.change}
                    </p>
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${
                  stat.color === 'blue' ? 'bg-blue-500/10' :
                  stat.color === 'green' ? 'bg-green-500/10' :
                  stat.color === 'red' ? 'bg-red-500/10' :
                  stat.color === 'indigo' ? 'bg-indigo-500/10' : 'bg-slate-500/10'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    stat.color === 'blue' ? 'text-blue-500' :
                    stat.color === 'green' ? 'text-green-500' :
                    stat.color === 'red' ? 'text-red-500' :
                    stat.color === 'indigo' ? 'text-indigo-500' : 'text-slate-500'
                  }`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Portfolio Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Portfolio Growth */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-500" />
                Global Portfolio Growth
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">₹{globalPortfolioReturns.currentValueInInr.toLocaleString()}</p>
              <p className={`text-xs mt-1 ${globalPortfolioReturns.returnPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                Return: {globalPortfolioReturns.returnPercent >= 0 ? '+' : ''}{globalPortfolioReturns.returnPercent.toFixed(2)}%
              </p>
            </div>
            <div className="flex gap-2">
              {['1D', '1W', '1M', '3M', '1Y'].map((period) => (
                <button
                  key={period}
                  onClick={() => setChartRange(period)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    period === chartRange ? 'bg-blue-500 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64 relative">
            {globalProjectionData.datasets[0]?.data?.length > 0 ? (
              <Line key={`global-chart-${chartRange}`} data={globalProjectionData} options={chartOptions} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 dark:text-slate-400">
                No global portfolio data
              </div>
            )}
          </div>
        </motion.div>

        {/* Crypto Portfolio Growth */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-500" />
                Crypto Portfolio Growth
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">₹{cryptoPortfolioReturns.currentValueInInr.toLocaleString()}</p>
              <p className={`text-xs mt-1 ${cryptoPortfolioReturns.returnPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                Return: {cryptoPortfolioReturns.returnPercent >= 0 ? '+' : ''}{cryptoPortfolioReturns.returnPercent.toFixed(2)}%
              </p>
            </div>
            <div className="flex gap-2">
              {['1D', '1W', '1M', '3M', '1Y'].map((period) => (
                <button
                  key={period}
                  onClick={() => setChartRange(period)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    period === chartRange ? 'bg-yellow-500 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64 relative">
            {cryptoProjectionData.datasets[0]?.data?.length > 0 ? (
              <Line key={`crypto-chart-${chartRange}`} data={cryptoProjectionData} options={chartOptions} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 dark:text-slate-400">
                No crypto portfolio data
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Asset Allocation & Portfolio Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Asset Allocation</h3>
          <div className="h-64">
            {(holdings.length > 0 || cryptoHoldings.length > 0) ? (
              <Doughnut 
                data={(() => {
                  // Combine all holdings and sum values for same symbols
                  const allHoldingsArray = [
                    ...holdings.map(h => ({ ...h, quote: quotesMap[h.symbol], type: 'stock' })),
                    ...cryptoHoldings.map(h => ({ ...h, quote: cryptoQuotesMap[h.symbol], type: 'crypto' }))
                  ];
                  
                  // Group by symbol and sum values
                  const holdingsMap = new Map();
                  allHoldingsArray.forEach(h => {
                    const key = h.symbol;
                    let value = h.quantity * (h.quote?.price || h.buyPrice);
                    
                    if (holdingsMap.has(key)) {
                      holdingsMap.set(key, holdingsMap.get(key) + value);
                    } else {
                      holdingsMap.set(key, value);
                    }
                  });
                  
                  const labels = Array.from(holdingsMap.keys());
                  const data = Array.from(holdingsMap.values());
                  
                  return {
                    labels,
                    datasets: [{
                      data,
                      backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(147, 51, 234, 0.8)',
                        'rgba(34, 211, 238, 0.8)',
                        'rgba(251, 146, 60, 0.8)',
                        'rgba(34, 197, 94, 0.8)',
                        'rgba(236, 72, 153, 0.8)',
                        'rgba(168, 85, 247, 0.8)',
                        'rgba(249, 115, 22, 0.8)',
                        'rgba(251, 191, 36, 0.8)',
                        'rgba(139, 69, 19, 0.8)',
                        'rgba(204, 183, 59, 0.8)',
                        'rgba(255, 165, 0, 0.8)',
                        'rgba(192, 192, 192, 0.8)'
                      ],
                      borderWidth: 2
                    }]
                  };
                })()}
                options={{ 
                  responsive: true, 
                  maintainAspectRatio: false, 
                  cutout: '60%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        padding: 10,
                        font: { size: 11 }
                      }
                    }
                  }
                }} 
              />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 dark:text-slate-400">
                <div className="text-center">
                  <p className="mb-2">No holdings</p>
                  <p className="text-xs">Add stocks or crypto to see allocation</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Portfolio Balance - Stocks vs Crypto */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }} 
          className="glass rounded-2xl p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Portfolio Balance</h3>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Globe className="w-4 h-4" />
              <span className="hidden md:inline">Stocks vs Crypto</span>
            </div>
          </div>
          
          {(() => {
            // Calculate total value for stocks
            const totalStockValue = holdings.reduce((sum, h) => {
              const q = quotesMap[h.symbol];
              if (!q) return sum;
              return sum + (h.quantity * q.price);
            }, 0);
            
            // Calculate total value for crypto
            const totalCryptoValue = cryptoHoldings.reduce((sum, h) => {
              const q = cryptoQuotesMap[h.symbol];
              if (!q) return sum;
              return sum + (h.quantity * q.price);
            }, 0);
            
            const totalValue = totalStockValue + totalCryptoValue;
            const stockPercent = totalValue > 0 ? (totalStockValue / totalValue * 100) : 0;
            const cryptoPercent = totalValue > 0 ? (totalCryptoValue / totalValue * 100) : 0;
            
            return (
              <div className="space-y-6">
                {/* Visual Distribution Bar */}
                <div className="relative h-6 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  {stockPercent > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stockPercent}%` }}
                      className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 to-blue-600"
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  )}
                  {cryptoPercent > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${cryptoPercent}%` }}
                      className="absolute right-0 top-0 h-full bg-gradient-to-r from-yellow-400 to-yellow-600"
                      transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                      style={{ left: `${stockPercent}%` }}
                    />
                  )}
                </div>

                {/* Detailed Stats */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Stocks Card */}
                  <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Stocks</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      ${totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{stockPercent.toFixed(1)}% of portfolio</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{holdings.length} holding{holdings.length !== 1 ? 's' : ''}</p>
                  </div>

                  {/* Crypto Card */}
                  <div className="p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Coins className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Crypto</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                      ${totalCryptoValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{cryptoPercent.toFixed(1)}% of portfolio</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{cryptoHoldings.length} holding{cryptoHoldings.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>

                {/* Total Value */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Portfolio Value</span>
                    <span className="text-xl font-bold text-slate-800 dark:text-white">
                      ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </motion.div>
      </div>

      {/* Portfolio Performance & Top Market Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Performance */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Your Portfolio Performance</h3>
          {(holdings.length > 0 || cryptoHoldings.length > 0) ? (
            <div className="space-y-3">
              {/* Combine all holdings and calculate performance */}
              {(() => {
                const allHoldingsWithPerformance = [
                  ...holdings.map(h => {
                    const q = quotesMap[h.symbol];
                    if (!q) return null;
                    const invested = h.quantity * h.buyPrice;
                    const current = h.quantity * q.price;
                    const profitLoss = current - invested;
                    const profitLossPercent = ((profitLoss / invested) * 100);
                    return { ...h, profitLoss, profitLossPercent, currentPrice: q.price, type: 'stock' };
                  }),
                  ...cryptoHoldings.map(h => {
                    const q = cryptoQuotesMap[h.symbol];
                    if (!q) return null;
                    const invested = h.quantity * h.buyPrice;
                    const current = h.quantity * q.price;
                    const profitLoss = current - invested;
                    const profitLossPercent = ((profitLoss / invested) * 100);
                    return { ...h, profitLoss, profitLossPercent, currentPrice: q.price, type: 'crypto' };
                  })
                ].filter(Boolean);

                return (
                  <>
                    {/* Top Gainers */}
                    {allHoldingsWithPerformance
                      .filter(h => h.profitLossPercent > 0)
                      .sort((a, b) => b.profitLossPercent - a.profitLossPercent)
                      .slice(0, 3)
                      .map((holding, index) => (
                        <div key={`${holding.type}-${holding.symbol}`} className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                              index === 0 ? 'bg-green-500' : index === 1 ? 'bg-green-400' : 'bg-green-300'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-white">{holding.symbol}</p>
                              <p className="text-xs text-slate-500">{holding.type === 'crypto' ? 'Crypto' : 'Stock'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-500">+${Math.abs(holding.profitLoss).toFixed(2)}</p>
                            <p className="text-xs text-green-500">+{holding.profitLossPercent.toFixed(2)}%</p>
                          </div>
                        </div>
                      ))}
                    
                    {/* Top Losers */}
                    {allHoldingsWithPerformance
                      .filter(h => h.profitLossPercent < 0)
                      .sort((a, b) => a.profitLossPercent - b.profitLossPercent)
                      .slice(0, 3)
                      .map((holding, index) => (
                        <div key={`${holding.type}-${holding.symbol}`} className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                              index === 0 ? 'bg-red-500' : index === 1 ? 'bg-red-400' : 'bg-red-300'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-white">{holding.symbol}</p>
                              <p className="text-xs text-slate-500">{holding.type === 'crypto' ? 'Crypto' : 'Stock'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-red-500">${holding.profitLoss.toFixed(2)}</p>
                            <p className="text-xs text-red-500">{holding.profitLossPercent.toFixed(2)}%</p>
                          </div>
                        </div>
                      ))}
                  </>
                );
              })()}
              
              {(holdings.filter(h => quotesMap[h.symbol]).length === 0 && cryptoHoldings.filter(h => cryptoQuotesMap[h.symbol]).length === 0) && (
                <p className="text-center text-slate-500 dark:text-slate-400 text-sm py-8">
                  Add holdings to see performance
                </p>
              )}
            </div>
          ) : (
            <div className="text-center text-slate-500 dark:text-slate-400 py-8">
              <p className="mb-2">No portfolio holdings</p>
              <p className="text-sm">Add stocks or crypto to track performance</p>
            </div>
          )}
        </motion.div>

        {/* Market Top Gainers */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Market Top Gainers</h3>
          </div>
          <div className="space-y-3">
            {topGainers.map((asset) => (
              <div key={asset.symbol} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-slate-800 dark:text-white">{asset.symbol}</p>
                  <p className="text-xs text-slate-500">{asset.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-800 dark:text-white">${asset.price.toLocaleString()}</p>
                  <p className="text-sm text-green-500">+{asset.changePercent.toFixed(2)}%</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Market Top Losers */}
      <div className="grid grid-cols-1 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Market Top Losers</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {topLosers.map((asset) => (
              <div key={asset.symbol} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <p className="font-medium text-slate-800 dark:text-white">{asset.symbol}</p>
                  <p className="text-xs text-slate-500">{asset.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-800 dark:text-white">${asset.price.toFixed(2)}</p>
                  <p className="text-sm text-red-500">{asset.changePercent.toFixed(2)}%</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Global Currency Calculator */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <ArrowLeftRight className="w-5 h-5 text-indigo-500" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Currency Calculator</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* From Currency */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              From
            </label>
            <select
              value={currencyFrom}
              onChange={(e) => setCurrencyFrom(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="USD">USD - US Dollar</option>
              <option value="INR">INR - Indian Rupee</option>
            </select>
          </div>

          {/* To Currency */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              To
            </label>
            <select
              value={currencyTo}
              onChange={(e) => setCurrencyTo(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="USD">USD - US Dollar</option>
              <option value="INR">INR - Indian Rupee</option>
            </select>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-slate-400 font-semibold">
                {currencyFrom === 'USD' ? '$' : '₹'}
              </span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Converted Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Converted
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-slate-400 font-semibold">
                {currencyTo === 'USD' ? '$' : '₹'}
              </span>
              <input
                type="text"
                value={convertedAmount}
                readOnly
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Exchange Rate Display */}
        {exchangeRate && amount && parseFloat(amount) > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              1 {currencyFrom} = {exchangeRate.toFixed(4)} {currencyTo}
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
