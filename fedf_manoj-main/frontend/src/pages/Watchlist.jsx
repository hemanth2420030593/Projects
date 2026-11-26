import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, TrendingUp, TrendingDown, Eye } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { generateSparkline } from '../services/api';

// Helper function to check if an asset is crypto
const isCryptoAsset = (asset) => {
  // Check if the asset has the crypto category/country set by the API
  if (asset?.category === 'crypto' || asset?.country === 'crypto') {
    return true;
  }
  // Fallback to known crypto symbols (for backwards compatibility)
  const known_crypto_symbols = ['BTC', 'ETH', 'SOL', 'ADA', 'BNB', 'AVAX', 'DOT', 'DOGE', 'MATIC', 'XRP', 'LTC', 'LINK', 'XLM',
    'USDT', 'USDC', 'BUSD', 'DAI', 'TRX', 'ETC', 'XMR', 'ATOM', 'ALGO', 'FIL', 'UNI', 'AAVE',
    'SAND', 'MANA', 'AXS', 'SHIB'];
  return known_crypto_symbols.includes(asset?.symbol?.toUpperCase());
};

// Helper function to check if a symbol is crypto (for symbol-only checks)
const isCrypto = (symbol) => {
  const known_crypto_symbols = ['BTC', 'ETH', 'SOL', 'ADA', 'BNB', 'AVAX', 'DOT', 'DOGE', 'MATIC', 'XRP', 'LTC', 'LINK', 'XLM',
    'USDT', 'USDC', 'BUSD', 'DAI', 'TRX', 'ETC', 'XMR', 'ATOM', 'ALGO', 'FIL', 'UNI', 'AAVE',
    'SAND', 'MANA', 'AXS', 'SHIB'];
  return known_crypto_symbols.includes(symbol?.toUpperCase());
};

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('watchlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [allAssets, setAllAssets] = useState([]);
  const [watchlistData, setWatchlistData] = useState({});
  const [historyData, setHistoryData] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [marketFilter, setMarketFilter] = useState('all'); // 'all', 'global'

  // Fetch market data (for suggestions/top list)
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

  // Fetch quotes for current watchlist (both stocks and crypto)
  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        if (watchlist.length === 0) return;
        const { marketAPI } = await import('../services/api');
        
        // Separate stocks and crypto
        const symbols = watchlist.filter(s => s && !isNaN(parseFloat(s)) === false);
        const stocks = [];
        const cryptos = [];
        
        symbols.forEach(sym => {
          if (isCrypto(sym)) {
            cryptos.push(sym);
          } else {
            stocks.push(sym);
          }
        });
        
        const promises = [];
        
        // Fetch stocks
        if (stocks.length > 0) {
          promises.push(marketAPI.getStockQuotes(stocks).catch(e => {
            console.error('Error fetching stock quotes:', e);
            return { success: false, data: [] };
          }));
        }
        
        // Fetch crypto
        if (cryptos.length > 0) {
          promises.push(marketAPI.getCryptoQuotes(cryptos).catch(e => {
            console.error('Error fetching crypto quotes:', e);
            return { success: false, data: [] };
          }));
        }
        
        const results = await Promise.all(promises);
        const map = {};
        
        results.forEach(resp => {
          if (resp.success && resp.data) {
            resp.data.forEach(a => {
              map[a.symbol] = a;
            });
          }
        });
        
        setWatchlistData(prev => ({ ...prev, ...map }));
      } catch (e) {
        console.error('Error fetching watchlist quotes', e);
      }
    };

    fetchQuotes();
    const interval = setInterval(fetchQuotes, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [watchlist]);

  // Fetch history for sparkline (both stocks and crypto)
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { marketAPI } = await import('../services/api');
        
        for (const sym of watchlist) {
          if (historyData[sym]) continue;
          
          // Use appropriate API based on asset type
          const resp = isCrypto(sym)
            ? await marketAPI.getCryptoHistory(sym, 30)
            : await marketAPI.getStockHistory(sym, 30);
          
          if (resp.success && resp.data && Array.isArray(resp.data.c) && resp.data.c.length > 0) {
            setHistoryData(prev => ({ ...prev, [sym]: resp.data.c }));
          }
        }
      } catch (e) {
        // ignore per-symbol failures
      }
    };
    fetchHistory();
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Filter watchlist by market
  const watchedAssets = watchlist.map(sym => watchlistData[sym] || allAssets.find(a => a.symbol === sym)).filter(Boolean);
  const filteredAssets = marketFilter === 'all' ? watchedAssets 
    : marketFilter === 'crypto' ? watchedAssets.filter(a => isCryptoAsset(a))
    : watchedAssets.filter(a => a.country !== 'IN');

  const [remoteResults, setRemoteResults] = useState([]);
  useEffect(() => {
    let active = true;
    const doSearch = async () => {
      try {
        if (!searchQuery.trim()) { setRemoteResults([]); return; }
        const { marketAPI } = await import('../services/api');
        
        // Search both stocks and crypto
        const [stockResp, cryptoResp] = await Promise.all([
          marketAPI.searchStocks(searchQuery.trim()),
          marketAPI.searchAssets(searchQuery.trim())
        ]);
        
        if (active) {
          const results = [];
          
          // Add crypto results
          if (cryptoResp.success && cryptoResp.data) {
            results.push(...cryptoResp.data);
          }
          
          // Add stock results  
          if (stockResp.success && stockResp.data) {
            results.push(...stockResp.data);
          }
          
          // Get quotes for results
          const symbols = results.map(r => r.symbol).slice(0, 10);
          if (symbols.length > 0) {
            const stocks = [];
            const cryptos = [];
            
            symbols.forEach(sym => {
              if (isCrypto(sym)) {
                cryptos.push(sym);
              } else {
                stocks.push(sym);
              }
            });
            
            const promises = [];
            if (stocks.length > 0) {
              promises.push(marketAPI.getStockQuotes(stocks));
            }
            if (cryptos.length > 0) {
              promises.push(marketAPI.getCryptoQuotes(cryptos));
            }
            
            const quoteResults = await Promise.all(promises);
            const enrichedResults = [];
            
            quoteResults.forEach(resp => {
              if (resp.success && resp.data) {
                enrichedResults.push(...resp.data);
              }
            });
            
            setRemoteResults(enrichedResults.slice(0, 10));
          } else {
            setRemoteResults([]);
          }
        }
      } catch (e) {
        console.error('Search error', e);
        setRemoteResults([]);
      }
    };
    const id = setTimeout(doSearch, 300);
    return () => { active = false; clearTimeout(id); };
  }, [searchQuery]);

  const addToWatchlist = (symbol) => {
    setWatchlist([...watchlist, symbol]);
    setSearchQuery('');
    setShowSearch(false);
  };

  const removeFromWatchlist = (symbol) => {
    setWatchlist(watchlist.filter(s => s !== symbol));
  };

  const MiniChart = ({ data, isPositive }) => {
    const chartData = {
      labels: data,
      datasets: [
        {
          data: data,
          borderColor: isPositive ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)',
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          pointRadius: 0
        }
      ]
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      scales: {
        x: { display: false },
        y: { display: false }
      }
    };

    return <Line data={chartData} options={options} />;
  };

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
            <Eye className="w-8 h-8" />
            Watchlist
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {watchlist.length} assets tracked
          </p>
        </div>
        <button
          onClick={() => setShowSearch(!showSearch)}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-shadow flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Asset
        </button>
      </div>

      {/* Search */}
      {showSearch && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="glass rounded-2xl p-4"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stocks or crypto (e.g., AAPL, BTC, Tesla)..."
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>
          {remoteResults.length > 0 && (
            <div className="mt-3 space-y-2">
              {remoteResults.map(asset => (
                <div
                  key={asset.symbol}
                  onClick={() => addToWatchlist(asset.symbol)}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">{asset.symbol}</p>
                    <p className="text-sm text-slate-500">{asset.name || ''}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800 dark:text-white">
                      ${asset.price.toLocaleString()}
                    </p>
                    <p className={`text-sm ${
                      asset.changePercent > 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {asset.changePercent > 0 ? '+' : ''}{(asset.changePercent || 0).toFixed(2)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Market Filter Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMarketFilter('all')}
          className={`px-4 py-2 rounded-xl transition-colors ${
            marketFilter === 'all' 
              ? 'bg-blue-500 text-white' 
              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
          }`}
        >
          All Markets
        </button>
        <button
          onClick={() => setMarketFilter('global')}
          className={`px-4 py-2 rounded-xl transition-colors ${
            marketFilter === 'global' 
              ? 'bg-blue-500 text-white' 
              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
          }`}
        >
          🌍 Global
        </button>
        <button
          onClick={() => setMarketFilter('crypto')}
          className={`px-4 py-2 rounded-xl transition-colors ${
            marketFilter === 'crypto' 
              ? 'bg-purple-500 text-white' 
              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
          }`}
        >
          ₿ Crypto
        </button>
      </div>

      {/* Watchlist Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredAssets.map((asset, index) => {
          const sparklineData = historyData[asset.symbol] || generateSparkline();
          const isPositive = asset.changePercent > 0;
          
          return (
            <motion.div
              key={asset.symbol}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass rounded-2xl p-6 hover:shadow-xl transition-shadow group relative overflow-hidden"
            >
              {/* Remove button */}
              <button
                onClick={() => removeFromWatchlist(asset.symbol)}
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 bg-red-500/20 text-red-500 rounded-lg text-xs hover:bg-red-500/30"
              >
                Remove
              </button>

              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                    {asset.symbol}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{asset.name}</p>
                  {isCryptoAsset(asset) && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-purple-500/20 text-purple-500 rounded text-xs font-medium">
                      Crypto
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-800 dark:text-white">
                    ${asset.price.toLocaleString()}
                  </p>
                  <div className={`flex items-center gap-1 justify-end mt-1 ${
                    isPositive ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    <span className="font-semibold">
                      {isPositive ? '+' : ''}{asset.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Mini chart */}
              <div className="h-20 mb-4">
                <MiniChart data={sparklineData} isPositive={isPositive} />
              </div>

              {/* Additional info */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Volume</p>
                  <p className="font-semibold text-slate-800 dark:text-white">{asset.volume}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Market Cap</p>
                  <p className="font-semibold text-slate-800 dark:text-white">{asset.marketCap}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {watchlist.length === 0 && (
        <div className="glass rounded-2xl p-12 text-center">
          <Eye className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">
            No assets in watchlist
          </h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            Start tracking stocks and crypto by adding them to your watchlist
          </p>
          <button
            onClick={() => setShowSearch(true)}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-shadow"
          >
            Add Your First Asset
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default Watchlist;