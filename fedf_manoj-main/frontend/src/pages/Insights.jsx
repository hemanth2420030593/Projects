import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, PieChart, DollarSign, Globe, BarChart3, Activity, TrendingDown, Coins } from 'lucide-react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Insights = () => {
  const [allAssets, setAllAssets] = useState([]);
  const [globalPortfolio, setGlobalPortfolio] = useState([]);
  const [cryptoPortfolio, setCryptoPortfolio] = useState([]);
  const [quotesMap, setQuotesMap] = useState({});
  const [cryptoQuotesMap, setCryptoQuotesMap] = useState({});
  const [usdToInr, setUsdToInr] = useState(83.5);

  // Fetch USD to INR rate
  useEffect(() => {
    const fetchUsdInr = async () => {
      try {
        const { marketAPI } = await import('../services/api');
        const resp = await marketAPI.getUsdToInrRate();
        if (resp.success) {
          setUsdToInr(resp.rate);
        }
      } catch (e) {
        console.error('Error fetching USD/INR rate:', e);
      }
    };
    fetchUsdInr();
  }, []);

  // Fetch market data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { marketAPI } = await import('../services/api');
        const response = await marketAPI.getAllMarkets();
        if (response.success) {
          setAllAssets(response.data.all);
        }
      } catch (error) {
        console.error('Error fetching market data:', error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Load portfolios
  useEffect(() => {
    const global = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
    setGlobalPortfolio(global);
    const crypto = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
    setCryptoPortfolio(crypto);
    
    const handleStorageChange = () => {
      const updatedGlobal = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
      setGlobalPortfolio(updatedGlobal);
      const updatedCrypto = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
      setCryptoPortfolio(updatedCrypto);
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 10000); // 10 seconds
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Fetch real-time quotes for portfolio holdings
  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        if (!globalPortfolio || globalPortfolio.length === 0) { 
          setQuotesMap({}); 
          return; 
        }
        
        const symbols = [...new Set(globalPortfolio.filter(h => h && h.symbol).map(h => h.symbol))];
        
        if (symbols.length > 0) {
          const { marketAPI } = await import('../services/api');
          const globalResp = await marketAPI.getGlobalQuotes(symbols).catch((e) => {
            console.error('Global quotes error:', e);
            return { success: false, data: [] };
          });
          
          const map = {};
          if (globalResp.success && globalResp.data && Array.isArray(globalResp.data)) {
            globalResp.data.forEach(a => { 
              if (a && a.symbol) {
                map[a.symbol] = { ...a, country: 'US' }; 
              }
            });
          }
          
          setQuotesMap(map);
        }
      } catch (e) {
        console.error('Error fetching portfolio quotes', e);
        setQuotesMap({});
      }
    };
    
    fetchQuotes();
    const id = setInterval(fetchQuotes, 60000); // Update every minute
    return () => clearInterval(id);
  }, [globalPortfolio]);

  // Fetch crypto quotes
  useEffect(() => {
    const fetchCryptoQuotes = async () => {
      try {
        if (!cryptoPortfolio || cryptoPortfolio.length === 0) { 
          setCryptoQuotesMap({}); 
          return; 
        }
        
        const symbols = [...new Set(cryptoPortfolio.filter(h => h && h.symbol).map(h => h.symbol))];
        
        if (symbols.length > 0) {
          const { marketAPI } = await import('../services/api');
          const cryptoResp = await marketAPI.getCryptoQuotes(symbols).catch((e) => {
            console.error('Crypto quotes error:', e);
            return { success: false, data: [] };
          });
          
          const map = {};
          if (cryptoResp.success && cryptoResp.data && Array.isArray(cryptoResp.data)) {
            cryptoResp.data.forEach(a => { 
              if (a && a.symbol) {
                map[a.symbol] = a; 
              }
            });
          }
          
          setCryptoQuotesMap(map);
        }
      } catch (e) {
        console.error('Error fetching crypto quotes', e);
        setCryptoQuotesMap({});
      }
    };
    
    fetchCryptoQuotes();
    const id = setInterval(fetchCryptoQuotes, 60000); // Update every minute
    return () => clearInterval(id);
  }, [cryptoPortfolio]);

  // Calculate real portfolio metrics
  const portfolioMetrics = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;
    let dailyChange = 0;
    const holdingsValue = [];

    globalPortfolio.forEach(h => {
      if (!h || !h.symbol) return;
      const q = quotesMap[h.symbol];
      if (!q) return;

      const quantity = Number(h.quantity) || 0;
      const buyPrice = Number(h.buyPrice) || 0;
      const price = Number(q?.price) || 0;
      const change = Number(q?.change) || 0;

      const invested = quantity * buyPrice;
      const current = quantity * price;
      const dailyPriceChange = quantity * change;

      totalInvested += invested;
      currentValue += current;
      dailyChange += dailyPriceChange;

      holdingsValue.push({ symbol: h.symbol, value: current });
    });

    const profitLoss = currentValue - totalInvested;
    const profitLossPercent = totalInvested > 0 ? ((currentValue - totalInvested) / totalInvested) * 100 : 0;
    const dailyChangePercent = currentValue > 0 ? ((dailyChange / currentValue) * 100) : 0;

    return {
      totalInvested,
      currentValue,
      profitLoss,
      profitLossPercent,
      dailyChange,
      dailyChangePercent,
      holdingsValue
    };
  }, [globalPortfolio, quotesMap]);

  // Calculate crypto portfolio metrics
  const cryptoMetrics = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;
    let dailyChange = 0;
    const holdingsValue = [];

    cryptoPortfolio.forEach(h => {
      if (!h || !h.symbol) return;
      const q = cryptoQuotesMap[h.symbol];
      if (!q) return;

      const quantity = Number(h.quantity) || 0;
      const buyPrice = Number(h.buyPrice) || 0;
      const price = Number(q?.price) || 0;
      const change = Number(q?.change) || 0;

      const invested = quantity * buyPrice;
      const current = quantity * price;
      const dailyPriceChange = quantity * change;

      totalInvested += invested;
      currentValue += current;
      dailyChange += dailyPriceChange;

      holdingsValue.push({ symbol: h.symbol, value: current });
    });

    const profitLoss = currentValue - totalInvested;
    const profitLossPercent = totalInvested > 0 ? ((currentValue - totalInvested) / totalInvested) * 100 : 0;
    const dailyChangePercent = currentValue > 0 ? ((dailyChange / currentValue) * 100) : 0;

    return {
      totalInvested,
      currentValue,
      profitLoss,
      profitLossPercent,
      dailyChange,
      dailyChangePercent,
      holdingsValue
    };
  }, [cryptoPortfolio, cryptoQuotesMap]);

  // Stock sector mapping
  const getSectorForSymbol = (symbol) => {
    const sectorMap = {
      // Technology
      'AAPL': 'Technology', 'MSFT': 'Technology', 'GOOGL': 'Technology', 'GOOG': 'Technology', 'META': 'Technology',
      'NVDA': 'Technology', 'AMD': 'Technology', 'INTC': 'Technology', 'ORCL': 'Technology', 'CRM': 'Technology',
      'ADBE': 'Technology', 'NOW': 'Technology', 'ZM': 'Technology', 'SNOW': 'Technology', 'CRWD': 'Technology',
      
      // Consumer Goods
      'TSLA': 'Consumer', 'NKE': 'Consumer', 'SBUX': 'Consumer', 'MCD': 'Consumer', 'PEP': 'Consumer',
      'KO': 'Consumer', 'PG': 'Consumer', 'DIS': 'Consumer', 'NFLX': 'Consumer', 'AMZN': 'Consumer',
      
      // Finance
      'JPM': 'Finance', 'BAC': 'Finance', 'WFC': 'Finance', 'GS': 'Finance', 'MS': 'Finance',
      'C': 'Finance', 'BLK': 'Finance', 'SCHW': 'Finance', 'COIN': 'Finance',
      
      // Healthcare
      'JNJ': 'Healthcare', 'PFE': 'Healthcare', 'UNH': 'Healthcare', 'ABT': 'Healthcare', 'MRK': 'Healthcare',
      'TMO': 'Healthcare', 'ABBV': 'Healthcare', 'AMGN': 'Healthcare', 'GILD': 'Healthcare',
      
      // Industrial
      'BA': 'Industrial', 'CAT': 'Industrial', 'GE': 'Industrial', 'HON': 'Industrial', 'DE': 'Industrial',
      
      // Energy
      'XOM': 'Energy', 'CVX': 'Energy', 'COP': 'Energy', 'SLB': 'Energy',
      
      // Retail
      'WMT': 'Retail', 'TGT': 'Retail', 'HD': 'Retail', 'LOW': 'Retail',
      
      // Communications
      'T': 'Telecom', 'VZ': 'Telecom', 'TMUS': 'Telecom',
      
      // Others
      'V': 'Payment', 'MA': 'Payment', 'PYPL': 'Payment'
    };
    
    return sectorMap[symbol.toUpperCase()] || 'Other';
  };

  // Calculate sector distribution from portfolio (by count)
  const sectorDistribution = useMemo(() => {
    const sectors = {};
    globalPortfolio.forEach(h => {
      if (!h || !h.symbol) return;
      const sector = getSectorForSymbol(h.symbol);
      sectors[sector] = (sectors[sector] || 0) + 1;
    });
    return sectors;
  }, [globalPortfolio]);

  // Calculate sector value distribution (by portfolio value)
  const sectorValueDistribution = useMemo(() => {
    const sectors = {};
    globalPortfolio.forEach(h => {
      if (!h || !h.symbol) return;
      const q = quotesMap[h.symbol];
      if (!q) return;

      const quantity = Number(h.quantity) || 0;
      const price = Number(q?.price) || 0;
      const value = quantity * price;

      const sector = getSectorForSymbol(h.symbol);
      sectors[sector] = (sectors[sector] || 0) + value;
    });
    return sectors;
  }, [globalPortfolio, quotesMap]);

  // Asset allocation data from portfolio
  const allocationData = useMemo(() => {
    const values = portfolioMetrics.holdingsValue
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 holdings
    
    return {
      labels: values.map(h => h.symbol),
      datasets: [{
        data: values.map(h => h.value),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(147, 51, 234, 0.8)',
          'rgba(34, 211, 238, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(14, 165, 233, 0.8)',
          'rgba(16, 185, 129, 0.8)'
        ],
        borderWidth: 2
      }]
    };
  }, [portfolioMetrics.holdingsValue]);

  // Sector chart data (pie chart with value distribution)
  const sectorChartData = useMemo(() => {
    const labels = Object.keys(sectorValueDistribution);
    const values = Object.values(sectorValueDistribution);
    
    // Sort by value and get top 8 sectors
    const sortedData = labels.map((label, index) => ({
      label,
      value: values[index]
    })).sort((a, b) => b.value - a.value).slice(0, 8);

    return {
      labels: sortedData.map(d => d.label),
      datasets: [
        {
          label: 'Value by Sector',
          data: sortedData.map(d => d.value),
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(147, 51, 234, 0.8)',
            'rgba(34, 211, 238, 0.8)',
            'rgba(251, 146, 60, 0.8)',
            'rgba(34, 197, 94, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(168, 85, 247, 0.8)',
            'rgba(249, 115, 22, 0.8)'
          ],
          borderWidth: 2
        }
      ]
    };
  }, [sectorValueDistribution]);

  // Crypto allocation data
  const cryptoAllocationData = useMemo(() => {
    const values = cryptoMetrics.holdingsValue
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 holdings
    
    return {
      labels: values.map(h => h.symbol),
      datasets: [{
        data: values.map(h => h.value),
        backgroundColor: [
          'rgba(251, 191, 36, 0.8)',   // Gold for BTC
          'rgba(139, 69, 19, 0.8)',    // Brown for ETH
          'rgba(204, 183, 59, 0.8)',   // Yellow for SOL
          'rgba(255, 165, 0, 0.8)',    // Orange for BNB
          'rgba(192, 192, 192, 0.8)',  // Silver for ADA
          'rgba(59, 130, 246, 0.8)',
          'rgba(147, 51, 234, 0.8)',
          'rgba(34, 211, 238, 0.8)',
          'rgba(251, 146, 60, 0.8)',
          'rgba(34, 197, 94, 0.8)'
        ],
        borderWidth: 2
      }]
    };
  }, [cryptoMetrics.holdingsValue]);

  // Calculate portfolio metrics
  const totalHoldings = globalPortfolio.length;
  const cryptoTotalHoldings = cryptoPortfolio.length;
  const totalDiversificationHoldings = totalHoldings + cryptoTotalHoldings;
  const diversificationScore = totalDiversificationHoldings > 10 ? 90 : totalDiversificationHoldings > 5 ? 70 : totalDiversificationHoldings > 0 ? 50 : 0;
  
  const insights = [
    {
      title: 'Portfolio Value',
      value: portfolioMetrics.currentValue > 0 
        ? `$${portfolioMetrics.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
        : 'No Holdings',
      description: portfolioMetrics.currentValue > 0 
        ? `Total invested: $${portfolioMetrics.totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : 'Add holdings to see portfolio value',
      icon: DollarSign,
      color: 'blue',
      trend: portfolioMetrics.profitLoss >= 0 ? 'up' : 'down'
    },
    {
      title: 'Total Return',
      value: portfolioMetrics.profitLossPercent >= 0 
        ? `+${portfolioMetrics.profitLossPercent.toFixed(2)}%` 
        : `${portfolioMetrics.profitLossPercent.toFixed(2)}%`,
      description: portfolioMetrics.totalInvested > 0
        ? `P&L: $${Math.abs(portfolioMetrics.profitLoss).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : 'Add holdings to see returns',
      icon: TrendingUp,
      color: portfolioMetrics.profitLoss >= 0 ? 'green' : 'red',
      trend: portfolioMetrics.profitLoss >= 0 ? 'up' : 'down'
    },
    {
      title: 'Diversification',
      value: `${diversificationScore}%`,
      description: totalDiversificationHoldings > 0 
        ? `${totalDiversificationHoldings} holdings across markets`
        : 'Add holdings to see score',
      icon: PieChart,
      color: 'purple',
      recommendation: totalDiversificationHoldings < 5 ? 'Add more holdings for better diversification' : 'Good diversification'
    },
    {
      title: 'Daily Change',
      value: portfolioMetrics.dailyChange >= 0 
        ? `+$${Math.abs(portfolioMetrics.dailyChange).toFixed(2)}` 
        : `-$${Math.abs(portfolioMetrics.dailyChange).toFixed(2)}`,
      description: portfolioMetrics.currentValue > 0
        ? `${portfolioMetrics.dailyChangePercent >= 0 ? '+' : ''}${portfolioMetrics.dailyChangePercent.toFixed(2)}% today`
        : 'Add holdings to track daily changes',
      icon: Activity,
      color: portfolioMetrics.dailyChange >= 0 ? 'green' : 'red',
      trend: portfolioMetrics.dailyChange >= 0 ? 'up' : 'down'
    }
  ];

  // Real portfolio metrics
  const marketMetrics = [
    { label: 'Total Holdings', value: `${totalHoldings}`, trend: 'neutral' },
    { label: 'Current Value', value: `$${portfolioMetrics.currentValue.toLocaleString()}`, trend: portfolioMetrics.profitLoss >= 0 ? 'up' : 'down' },
    { label: 'Total Invested', value: `$${portfolioMetrics.totalInvested.toLocaleString()}`, trend: 'neutral' },
    { label: 'Profit/Loss', value: `$${portfolioMetrics.profitLoss.toLocaleString()}`, trend: portfolioMetrics.profitLoss >= 0 ? 'up' : 'down' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
          <BarChart3 className="w-8 h-8" />
          Market Insights
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Deep analytics and portfolio intelligence
        </p>
      </div>

      {/* Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <motion.div
              key={insight.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass rounded-2xl p-6 hover:shadow-xl transition-shadow"
            >
              <div className={`p-3 rounded-xl bg-${insight.color}-500/10 w-fit mb-4`}>
                <Icon className={`w-6 h-6 text-${insight.color}-500`} />
              </div>
              <h3 className="font-semibold text-slate-800 dark:text-white mb-1">
                {insight.title}
              </h3>
              <p className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
                {insight.value}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                {insight.description}
              </p>
              {insight.recommendation && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs font-medium text-blue-500">
                  💡 {insight.recommendation}
                </p>
              </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Market Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6"
      >
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Portfolio Metrics
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {marketMetrics.map((metric, index) => (
            <div key={metric.label} className="text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{metric.label}</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{metric.value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Allocation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-6">
            Top Holdings Allocation
          </h3>
          <div className="h-80 flex items-center justify-center">
            {allocationData.labels.length > 0 ? (
              <Pie 
                data={allocationData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: {
                        padding: 15,
                        font: { size: 12, weight: 500 },
                        color: 'rgba(51, 65, 85, 1)'
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          return `${context.label}: $${context.parsed.toFixed(2)}`;
                        }
                      }
                    }
                  }
                }} 
              />
            ) : (
              <div className="text-center text-slate-500 dark:text-slate-400">
                <p>No portfolio data</p>
                <p className="text-sm mt-2">Add holdings to see allocation</p>
            </div>
            )}
          </div>
        </motion.div>

        {/* Sector Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-6">
            Portfolio by Sector
          </h3>
          <div className="h-80 flex items-center justify-center">
            {sectorChartData.labels.length > 0 ? (
              <Pie 
                data={sectorChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: {
                        padding: 15,
                        font: { size: 12, weight: 500 },
                        color: 'rgba(51, 65, 85, 1)'
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          return `${context.label}: $${context.parsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                        }
                      }
                    }
                  }
                }} 
              />
            ) : (
              <div className="text-center text-slate-500 dark:text-slate-400">
                <p>No sector data available</p>
                <p className="text-sm mt-2">Add holdings to see sector distribution</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Crypto Insights Section */}
      {cryptoTotalHoldings > 0 && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Coins className="w-5 h-5 text-yellow-500" />
              Crypto Portfolio Metrics
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Crypto Holdings</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{cryptoTotalHoldings}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Current Value</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">${cryptoMetrics.currentValue.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Total Invested</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">${cryptoMetrics.totalInvested.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Profit/Loss</p>
                <p className={`text-2xl font-bold ${cryptoMetrics.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  ${Math.abs(cryptoMetrics.profitLoss).toLocaleString()}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Crypto Allocation Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Coins className="w-5 h-5 text-yellow-500" />
              Crypto Holdings Allocation
            </h3>
            <div className="h-80 flex items-center justify-center">
              {cryptoAllocationData.labels.length > 0 ? (
                <Pie 
                  data={cryptoAllocationData} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                      legend: {
                        position: 'right',
                        labels: {
                          padding: 15,
                          font: { size: 12, weight: 500 },
                          color: 'rgba(51, 65, 85, 1)'
                        }
                      },
                      tooltip: {
                        callbacks: {
                          label: (context) => {
                            return `${context.label}: $${context.parsed.toFixed(2)}`;
                          }
                        }
                      }
                    }
                  }} 
                />
              ) : (
                <div className="text-center text-slate-500 dark:text-slate-400">
                  <p>No crypto holdings data</p>
                  <p className="text-sm mt-2">Add crypto holdings to see allocation</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </motion.div>
  );
};

export default Insights;