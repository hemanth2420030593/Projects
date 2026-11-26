import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, TrendingUp, TrendingDown, Briefcase } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import { generateHistoricalData } from '../services/api';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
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

const GlobalPortfolio = () => {
  const [holdings, setHoldings] = useState(() => {
    const saved = localStorage.getItem('globalPortfolio');
    return saved ? JSON.parse(saved) : [];
  });
  const [quotesMap, setQuotesMap] = useState({});
  const [portfolioHistory, setPortfolioHistory] = useState({ t: [], v: [] });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [projectionRange, setProjectionRange] = useState('1Y'); // Default to 1 year
  
  // Immediate fallback if holdings exist but no data yet
  useEffect(() => {
    if (holdings.length > 0 && portfolioHistory.v.length === 0) {
      console.log('Holdings exist but no history, generating immediate fallback');
      const days = 30;
      const fallbackData = Array.from({ length: days }, (_, i) => {
        const timestamp = Math.floor(Date.now() / 1000) - (days - i) * 86400;
        return timestamp;
      });
      
      // Calculate actual current value using quotes or buy prices
      const totalInvested = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
      let currentValue = 0;
      
      holdings.forEach(holding => {
        const asset = quotesMap[holding.symbol];
        if (asset && asset.price) {
          currentValue += holding.quantity * asset.price;
        } else {
          // Use buy price if quote not available
          currentValue += holding.quantity * holding.buyPrice;
        }
      });
      
      // If no current value (no quotes), use total invested
      if (currentValue === 0) currentValue = totalInvested;
      
      console.log(`Generating fallback - Invested: ${totalInvested}, Current: ${currentValue}`);
      
      const fallbackValues = Array.from({ length: days }, (_, i) => {
        const progress = i / (days - 1);
        // Interpolate from 90% of invested to actual current value
        const startValue = totalInvested * 0.9;
        const endValue = currentValue;
        return startValue + (endValue - startValue) * progress;
      });
      setPortfolioHistory({ t: fallbackData, v: fallbackValues });
    }
  }, [holdings.length, portfolioHistory.v.length, quotesMap]);
  const [newHolding, setNewHolding] = useState({
    symbol: '',
    quantity: '',
    buyPrice: ''
  });

  // Fetch quotes for current holdings (Global stocks only)
  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const symbols = [...new Set(holdings.map(h => h.symbol))];
        if (symbols.length === 0) { setQuotesMap({}); return; }
        const { marketAPI } = await import('../services/api');
        const resp = await marketAPI.getGlobalQuotes(symbols);
        if (resp.success) {
          const map = {};
          resp.data.forEach(a => { map[a.symbol] = a; });
          setQuotesMap(map);
        }
      } catch (e) {
        console.error('Error fetching global portfolio quotes', e);
      }
    };
    fetchQuotes();
    const id = setInterval(fetchQuotes, 30000); // 30 seconds
    return () => clearInterval(id);
  }, [holdings]);

  // Build portfolio value time series
  useEffect(() => {
    const fetchPortfolioHistory = async () => {
      try {
        const symbols = [...new Set(holdings.map(h => h.symbol))];
        if (symbols.length === 0) {
          setPortfolioHistory({ t: [], v: [] });
          return;
        }
        const days = 30;
        const { marketAPI } = await import('../services/api');

        console.log('Fetching portfolio history for symbols:', symbols);
        const results = await Promise.all(
          symbols.map(sym => marketAPI.getGlobalHistory(sym, days).catch((e) => {
            console.error(`Failed to fetch history for ${sym}:`, e);
            return { success: false };
          }))
        );

        console.log('History fetch results:', results);
        const tsSets = [];
        const priceMaps = {};
        results.forEach((res, idx) => {
          const sym = symbols[idx];
          if (!res || !res.success || !res.data || !Array.isArray(res.data.t)) {
            console.log(`Skipping ${sym} - invalid response:`, res);
            return;
          }
          const { t, c } = res.data;
          if (t && c && t.length > 0 && c.length > 0) {
            tsSets.push(new Set(t));
            priceMaps[sym] = new Map(t.map((ts, i) => [ts, c[i]]));
            console.log(`Added ${sym} with ${t.length} data points`);
          }
        });

        if (tsSets.length === 0) {
          console.warn('No historical data found, generating fallback data');
          // Calculate actual current value and total invested
          const totalInvested = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
          let currentValue = 0;
          
          holdings.forEach(holding => {
            const asset = quotesMap[holding.symbol];
            if (asset && asset.price) {
              currentValue += holding.quantity * asset.price;
            } else {
              currentValue += holding.quantity * holding.buyPrice;
            }
          });
          
          if (currentValue === 0) currentValue = totalInvested;
          
          console.log(`Generating fallback - Invested: ${totalInvested}, Current: ${currentValue}`);
          
          const fallbackData = Array.from({ length: days }, (_, i) => {
            const timestamp = Math.floor(Date.now() / 1000) - (days - i) * 86400;
            return timestamp;
          });
          const fallbackValues = Array.from({ length: days }, (_, i) => {
            // Interpolate from 90% of invested to actual current value
            const progress = i / (days - 1);
            const startValue = totalInvested * 0.9;
            const endValue = currentValue;
            return startValue + (endValue - startValue) * progress;
          });
          setPortfolioHistory({ t: fallbackData, v: fallbackValues });
          return;
        }

        const commonTimestamps = Array.from(tsSets.reduce((acc, s) => {
          return acc.filter(ts => s.has(ts));
        }, tsSets[0]));

        console.log(`Common timestamps found: ${commonTimestamps.length}`);

        const portfolioValues = commonTimestamps.map(ts => {
          return holdings.reduce((sum, h) => {
            const price = priceMaps[h.symbol]?.get(ts);
            return sum + (price ? h.quantity * price : 0);
          }, 0);
        });

        console.log('Setting portfolio history with', portfolioValues.length, 'values');
        setPortfolioHistory({ t: commonTimestamps, v: portfolioValues });
      } catch (e) {
        console.error('Error building portfolio history', e);
        // Set empty history on error
        setPortfolioHistory({ t: [], v: [] });
      }
    };
    fetchPortfolioHistory();
  }, [holdings, quotesMap]);

  useEffect(() => {
    localStorage.setItem('globalPortfolio', JSON.stringify(holdings));
  }, [holdings]);

  const calculatePortfolio = () => {
    let totalInvested = 0;
    let currentValue = 0;
    const enrichedHoldings = holdings.map(holding => {
      const asset = quotesMap[holding.symbol];
      if (!asset) return null;
      
      const invested = holding.quantity * holding.buyPrice;
      const current = holding.quantity * asset.price;
      const profitLoss = current - invested;
      const profitLossPercent = ((current - invested) / invested) * 100;

      totalInvested += invested;
      currentValue += current;

      return {
        ...holding,
        currentPrice: asset.price,
        invested,
        currentValue: current,
        profitLoss,
        profitLossPercent,
        name: asset.name || holding.symbol,
        change: asset.change,
        changePercent: asset.changePercent
      };
    }).filter(Boolean);

    const totalProfitLoss = currentValue - totalInvested;
    const totalProfitLossPercent = ((currentValue - totalInvested) / totalInvested) * 100;

    return {
      enrichedHoldings,
      totalInvested,
      currentValue,
      totalProfitLoss,
      totalProfitLossPercent
    };
  };

  const portfolio = calculatePortfolio();

  const addHolding = () => {
    if (newHolding.symbol && newHolding.quantity && newHolding.buyPrice) {
      setHoldings([...holdings, {
        symbol: newHolding.symbol,
        quantity: parseFloat(newHolding.quantity),
        buyPrice: parseFloat(newHolding.buyPrice)
      }]);
      setNewHolding({ symbol: '', quantity: '', buyPrice: '' });
      setIsAddModalOpen(false);
    }
  };

  const removeHolding = (symbol) => {
    setHoldings(holdings.filter(h => h.symbol !== symbol));
  };


  const allocationData = {
    labels: portfolio.enrichedHoldings.map(h => h.symbol),
    datasets: [{
      data: portfolio.enrichedHoldings.map(h => h.currentValue),
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(147, 51, 234, 0.8)',
        'rgba(34, 211, 238, 0.8)',
        'rgba(251, 146, 60, 0.8)',
        'rgba(34, 197, 94, 0.8)'
      ],
      borderWidth: 2
    }]
  };

  // Calculate growth projections based on current return percentage
  const growthProjectionData = (() => {
    if (!portfolio.currentValue || portfolio.currentValue === 0) {
      return { labels: [], datasets: [] };
    }

    const currentValue = portfolio.currentValue;
    const totalReturn = portfolio.totalProfitLossPercent; // Already a percentage (e.g., 10 for 10%)
    
    // Calculate the annualized rate assuming the current return
    const annualRate = totalReturn / 100; // Convert to decimal
    const dailyMultiplier = Math.pow(1 + annualRate, 1/365); // Daily compounding

    // Calculate projections
    const calculateProjection = (days) => {
      if (days === 0) return currentValue;
      // If negative return, the projection would decrease
      if (annualRate < 0) {
        // For negative returns, show linear decay
        return currentValue * (1 + (annualRate * days / 365));
      }
      // For positive returns, use compounding
      return currentValue * Math.pow(dailyMultiplier, days);
    };

    // Calculate all projections
    const allProjections = {
      '1D': calculateProjection(1),
      '1W': calculateProjection(7),
      '1M': calculateProjection(30),
      '1Y': calculateProjection(365)
    };

    // Filter based on selected range
    const rangeMapping = {
      '1D': ['1D'],
      '1W': ['Now', '1D', '2D', '3D', '4D', '5D', '6D', '1W'],
      '1M': ['Now', '1W', '2W', '3W', '1M'],
      '1Y': ['Now', '1W', '1M', '3M', '6M', '1Y']
    };

    // Calculate intermediate points for selected range
    const getFilteredData = () => {
      const selectedRange = projectionRange;
      
      if (selectedRange === '1D') {
        // Show hourly for 1 day (25 points including Now)
        const data = [currentValue];
        const labels = ['Now'];
        for (let i = 1; i <= 24; i++) {
          data.push(calculateProjection(i / 24)); // Each hour
          labels.push(`${i}h`);
        }
        return { labels, data };
      } else if (selectedRange === '1W') {
        // Show daily for 1 week
        const data = [currentValue];
        for (let i = 1; i <= 7; i++) {
          data.push(calculateProjection(i));
        }
        return {
          labels: ['Now', '1D', '2D', '3D', '4D', '5D', '6D', '7D'],
          data
        };
      } else if (selectedRange === '1M') {
        // Show weekly for 1 month (4 points)
        const data = [currentValue];
        for (let i = 1; i <= 4; i++) {
          data.push(calculateProjection(i * 7));
        }
        return {
          labels: ['Now', '1W', '2W', '3W', '4W'],
          data
        };
      } else { // 1Y
        // Show monthly for 1 year (12 points)
        const data = [currentValue];
        for (let i = 1; i <= 12; i++) {
          data.push(calculateProjection(i * 30));
        }
        return {
          labels: ['Now', '1M', '2M', '3M', '4M', '5M', '6M', '7M', '8M', '9M', '10M', '11M', '12M'],
          data
        };
      }
    };

    const { labels, data } = getFilteredData();

    return {
      labels,
      datasets: [
        {
          label: 'Projected Value ($)',
          data,
          borderColor: totalReturn >= 0 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)',
          backgroundColor: totalReturn >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 6,
          pointBackgroundColor: totalReturn >= 0 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)',
          pointHoverRadius: 8
        }
      ]
    };
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <Briefcase className="w-8 h-8" />
            Global Portfolio <span className="text-xl text-blue-500">💰 USD</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage your global investments
          </p>
        </div>
        
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-lg">
              <Plus className="w-5 h-5 mr-2" />
              Add Holding
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
            <DialogHeader>
              <DialogTitle>Add New Holding</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="symbol">Symbol</Label>
                <Input
                  id="symbol"
                  value={newHolding.symbol}
                  onChange={(e) => setNewHolding({ ...newHolding, symbol: e.target.value.toUpperCase().trim() })}
                  placeholder="e.g., AAPL, MSFT, TSLA"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={newHolding.quantity}
                  onChange={(e) => setNewHolding({ ...newHolding, quantity: e.target.value })}
                  placeholder="Number of shares"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="buyPrice">Buy Price (USD)</Label>
                <Input
                  id="buyPrice"
                  type="number"
                  value={newHolding.buyPrice}
                  onChange={(e) => setNewHolding({ ...newHolding, buyPrice: e.target.value })}
                  placeholder="Price per share in USD"
                  className="mt-1"
                />
              </div>
              <Button onClick={addHolding} className="w-full">Add Holding</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Portfolio Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6"
        >
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">Total Invested</p>
          <p className="text-3xl font-bold text-slate-800 dark:text-white">
            ${portfolio.totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6"
        >
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">Current Value</p>
          <p className="text-3xl font-bold text-slate-800 dark:text-white">
            ${portfolio.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6"
        >
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">Profit/Loss</p>
          <p className={`text-3xl font-bold flex items-center gap-2 ${portfolio.totalProfitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {portfolio.totalProfitLoss >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
            ${Math.abs(portfolio.totalProfitLoss).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6"
        >
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">Return %</p>
          <p className={`text-3xl font-bold ${portfolio.totalProfitLossPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {portfolio.totalProfitLossPercent >= 0 ? '+' : ''}{portfolio.totalProfitLossPercent.toFixed(2)}%
          </p>
        </motion.div>
      </div>

      {/* Charts & Portfolio Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Asset Allocation</h3>
          <div className="h-64">
            {allocationData.labels.length > 0 ? (
              <Doughnut data={allocationData} options={{ responsive: true, maintainAspectRatio: false, cutout: '60%' }} />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500">
                No holdings yet.
              </div>
            )}
          </div>
        </motion.div>

        {/* Portfolio Performance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 lg:col-span-2"
        >
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Portfolio Performance</h3>
          {portfolio.enrichedHoldings.length > 0 ? (
            <div className="space-y-4">
              {/* Top Performers */}
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Top Gainers</p>
                <div className="space-y-2">
                  {portfolio.enrichedHoldings
                    .filter(h => h.profitLossPercent > 0)
                    .sort((a, b) => b.profitLossPercent - a.profitLossPercent)
                    .slice(0, 3)
                    .map((holding, index) => (
                      <div key={holding.symbol} className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                            index === 0 ? 'bg-green-500' : index === 1 ? 'bg-green-400' : 'bg-green-300'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-white">{holding.symbol}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{holding.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-500">+${Math.abs(holding.profitLoss).toFixed(2)}</p>
                          <p className="text-xs text-green-500">+{holding.profitLossPercent.toFixed(2)}%</p>
                        </div>
                      </div>
                    ))}
                  {portfolio.enrichedHoldings.filter(h => h.profitLossPercent > 0).length === 0 && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic">No gainers yet</p>
                  )}
                </div>
              </div>

              {/* Worst Performers */}
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Top Losers</p>
                <div className="space-y-2">
                  {portfolio.enrichedHoldings
                    .filter(h => h.profitLossPercent < 0)
                    .sort((a, b) => a.profitLossPercent - b.profitLossPercent)
                    .slice(0, 3)
                    .map((holding, index) => (
                      <div key={holding.symbol} className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                            index === 0 ? 'bg-red-500' : index === 1 ? 'bg-red-400' : 'bg-red-300'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-white">{holding.symbol}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{holding.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-red-500">${holding.profitLoss.toFixed(2)}</p>
                          <p className="text-xs text-red-500">{holding.profitLossPercent.toFixed(2)}%</p>
                        </div>
                      </div>
                    ))}
                  {portfolio.enrichedHoldings.filter(h => h.profitLossPercent < 0).length === 0 && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic">No losers - All green! 🎉</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500">
              Add holdings to see performance breakdown
            </div>
          )}
        </motion.div>
      </div>

      {/* Growth Projection Chart */}
      {growthProjectionData.labels.length > 0 && portfolio.totalInvested > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6"
        >
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Growth Projection</h3>
              <p className={`text-sm font-medium ${portfolio.totalProfitLossPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                Current Return: {portfolio.totalProfitLossPercent >= 0 ? '+' : ''}{portfolio.totalProfitLossPercent.toFixed(2)}%
              </p>
            </div>
            {/* Time Range Selection Buttons */}
            <div className="flex gap-2">
              {['1D', '1W', '1M', '1Y'].map((range) => (
                <button
                  key={range}
                  onClick={() => setProjectionRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    projectionRange === range
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64">
            <Line 
              data={growthProjectionData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: false,
                    ticks: {
                      callback: function(value) {
                        return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
                      },
                      font: {
                        size: 11
                      }
                    }
                  },
                  x: {
                    ticks: {
                      font: {
                        size: 11
                      }
                    }
                  }
                },
                plugins: {
                  legend: {
                    display: false
                  },
                  tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    padding: 12,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 13 },
                    callbacks: {
                      title: function(context) {
                        return context[0].label;
                      },
                      label: function(context) {
                        const projectedValue = context.parsed.y;
                        const change = projectedValue - portfolio.currentValue;
                        const changePercent = ((change / portfolio.currentValue) * 100);
                        const changePercentFormatted = Math.abs(changePercent).toFixed(2);
                        return [
                          `Value: $${projectedValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                          change !== 0 ? `${change >= 0 ? '+' : '-'}$${Math.abs(change).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${change >= 0 ? '+' : ''}${changePercentFormatted}%)` : 'No change'
                        ];
                      }
                    }
                  }
                }
              }} 
            />
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              ⚠️ Projections are hypothetical and based on compounding current returns. Actual results may vary.
            </p>
          </div>
        </motion.div>
      )}

      {/* Holdings Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 overflow-x-auto"
      >
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Holdings</h3>
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <th className="pb-3">Symbol</th>
              <th className="pb-3">Quantity</th>
              <th className="pb-3">Buy Price</th>
              <th className="pb-3">Current Price</th>
              <th className="pb-3">Invested</th>
              <th className="pb-3">Current Value</th>
              <th className="pb-3">P/L</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {portfolio.enrichedHoldings.map((holding, index) => (
              <motion.tr
                key={holding.symbol}
                className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <td className="py-4">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">{holding.symbol}</p>
                    <p className="text-xs text-slate-500">{holding.name}</p>
                  </div>
                </td>
                <td className="py-4 text-slate-800 dark:text-white">{holding.quantity}</td>
                <td className="py-4 text-slate-800 dark:text-white">${holding.buyPrice.toFixed(2)}</td>
                <td className="py-4 text-slate-800 dark:text-white">${holding.currentPrice.toFixed(2)}</td>
                <td className="py-4 text-slate-800 dark:text-white">${holding.invested.toFixed(2)}</td>
                <td className="py-4 text-slate-800 dark:text-white">${holding.currentValue.toFixed(2)}</td>
                <td className="py-4">
                  <div>
                    <p className={`font-semibold ${holding.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {holding.profitLoss >= 0 ? '+' : ''}${Math.abs(holding.profitLoss).toFixed(2)}
                    </p>
                    <p className={`text-xs ${holding.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {holding.profitLoss >= 0 ? '+' : ''}{holding.profitLossPercent.toFixed(2)}%
                    </p>
                  </div>
                </td>
                <td className="py-4">
                  <button
                    onClick={() => removeHolding(holding.symbol)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </motion.tr>
            ))}
            {portfolio.enrichedHoldings.length === 0 && (
              <tr>
                <td colSpan="8" className="py-12 text-center text-slate-500">
                  No holdings yet. Add your first global stock holding.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
};

export default GlobalPortfolio;

