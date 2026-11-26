import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, TrendingUp, TrendingDown, X } from 'lucide-react';

const NotificationToast = () => {
  const [notifications, setNotifications] = useState([]);
  const [previousPrices, setPreviousPrices] = useState({});
  const [previousChanges, setPreviousChanges] = useState({});

  useEffect(() => {
    // Load portfolios
    const loadPortfolios = () => {
      const global = JSON.parse(localStorage.getItem('globalPortfolio') || '[]');
      const crypto = JSON.parse(localStorage.getItem('cryptoPortfolio') || '[]');
      return [...global, ...crypto];
    };

    // Fetch quotes for portfolio holdings
    const fetchQuotes = async () => {
      try {
        const holdings = loadPortfolios();
        if (holdings.length === 0) return;

        const symbols = [...new Set(holdings.map(h => h.symbol))];
        
        if (symbols.length > 0) {
          const { marketAPI } = await import('../services/api');
          
          // Get both global and crypto quotes
          const [globalResp, cryptoResp] = await Promise.all([
            marketAPI.getGlobalQuotes(symbols).catch(() => ({ success: false, data: [] })),
            marketAPI.getCryptoQuotes(symbols).catch(() => ({ success: false, data: [] }))
          ]);

          const quotesMap = {};
          
          // Merge global quotes
          if (globalResp.success && globalResp.data) {
            globalResp.data.forEach(a => {
              if (a && a.symbol) {
                quotesMap[a.symbol] = a;
              }
            });
          }
          
          // Merge crypto quotes (crypto symbols typically don't overlap with stock symbols)
          if (cryptoResp.success && cryptoResp.data) {
            cryptoResp.data.forEach(a => {
              if (a && a.symbol) {
                quotesMap[a.symbol] = a;
              }
            });
          }

          // Check for significant changes
          const newNotifications = [];
          
          Object.entries(quotesMap).forEach(([symbol, quote]) => {
            const price = quote.price || 0;
            const changePercent = quote.changePercent || 0;
            const previousPrice = previousPrices[symbol];
            const previousChange = previousChanges[symbol] || 0;

            // Only notify if:
            // 1. We have previous data
            // 2. The change is significant (>3% gain or >2% loss)
            // 3. The change hasn't been notified before
            if (previousPrice && Math.abs(changePercent) > 0) {
              const isGain = changePercent > 3;
              const isLoss = changePercent < -2;
              const isNewChange = Math.abs(changePercent - previousChange) > 1;

              if ((isGain || isLoss) && isNewChange) {
                const notification = {
                  id: Date.now() + symbol,
                  symbol: symbol,
                  message: isGain 
                    ? `${symbol} is up ${changePercent.toFixed(2)}% today! 📈` 
                    : `${symbol} dropped ${Math.abs(changePercent).toFixed(2)}% ⚠️`,
                  icon: isGain ? TrendingUp : TrendingDown,
                  color: isGain ? 'green' : 'red',
                  changePercent: changePercent,
                  price: price
                };
                newNotifications.push(notification);
              }
            }
          });

          // Add new notifications
          if (newNotifications.length > 0) {
            setNotifications(prev => {
              // Only keep recent notifications (last 10 seconds)
              const recentNotifications = prev.filter(n => Date.now() - n.id < 10000);
              return [...recentNotifications, ...newNotifications].slice(-3);
            });
          }

          // Update previous prices and changes
          const newPreviousPrices = {};
          const newPreviousChanges = {};
          Object.entries(quotesMap).forEach(([symbol, quote]) => {
            newPreviousPrices[symbol] = quote.price || 0;
            newPreviousChanges[symbol] = quote.changePercent || 0;
          });
          setPreviousPrices(prev => ({ ...prev, ...newPreviousPrices }));
          setPreviousChanges(prev => ({ ...prev, ...newPreviousChanges }));
        }
      } catch (error) {
        console.error('Error fetching quotes for notifications:', error);
      }
    };

    // Initial fetch
    fetchQuotes();

    // Set up interval to check for changes
    const interval = setInterval(fetchQuotes, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [previousPrices, previousChanges]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed top-6 right-6 z-50 space-y-3 pointer-events-none">
      {notifications.map((notification) => {
        const Icon = notification.icon;
        return (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`glass rounded-xl p-4 shadow-xl pointer-events-auto min-w-[300px] border ${
              notification.color === 'green' ? 'border-green-500/30' :
              notification.color === 'red' ? 'border-red-500/30' :
              'border-yellow-500/30'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${
                notification.color === 'green' ? 'bg-green-500/20 text-green-500' :
                notification.color === 'red' ? 'bg-red-500/20 text-red-500' :
                'bg-yellow-500/20 text-yellow-500'
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {notification.message}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {notification.price && `Price: $${notification.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </p>
              </div>
              <button
                onClick={() => removeNotification(notification.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default NotificationToast;