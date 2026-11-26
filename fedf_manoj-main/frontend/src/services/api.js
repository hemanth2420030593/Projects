import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
const API = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Market Data APIs
export const marketAPI = {
  // Get all markets (stocks + crypto)
  getAllMarkets: async () => {
    const response = await api.get('/markets/all');
    return response.data;
  },

  // Get stocks only
  getStocks: async (symbols = null) => {
    const params = symbols ? { symbols: symbols.join(',') } : {};
    const response = await api.get('/markets/stocks', { params });
    return response.data;
  },

  // Get crypto only
  getCrypto: async (symbols = null) => {
    const params = symbols ? { symbols: symbols.join(',') } : {};
    const response = await api.get('/markets/crypto', { params });
    return response.data;
  },

  // Search assets
  searchAssets: async (query) => {
    const response = await api.get('/markets/search', { params: { query } });
    return response.data;
  },

  // Search global stocks via backend (Finnhub)
  searchStocks: async (query) => {
    const response = await api.get('/markets/stocks/search', { params: { query } });
    return response.data;
  },

  // Get quotes for a list of symbols
  getStockQuotes: async (symbols) => {
    const response = await api.get('/markets/stocks/quotes', { params: { symbols: symbols.join(',') } });
    return response.data;
  },

  // Get historical candles for a symbol
  getStockHistory: async (symbol, days = 30) => {
    const response = await api.get('/markets/stocks/history', { params: { symbol, days } });
    return response.data;
  },

  // Get USD to INR conversion rate
  getUsdToInrRate: async () => {
    const response = await api.get('/currency/usd-to-inr');
    return response.data;
  },

  // Global Market APIs
  getGlobalStocks: async () => {
    const response = await api.get('/markets/global/stocks');
    return response.data;
  },

  getGlobalQuote: async (symbol) => {
    const response = await api.get('/markets/global/quote', { params: { symbol } });
    return response.data;
  },

  getGlobalQuotes: async (symbols) => {
    const response = await api.get('/markets/global/quotes', { params: { symbols: symbols.join(',') } });
    return response.data;
  },

  getGlobalHistory: async (symbol, days = 30) => {
    const response = await api.get('/markets/global/history', { params: { symbol, days } });
    return response.data;
  },

  // Crypto APIs
  getCryptoQuotes: async (symbols) => {
    const response = await api.get('/markets/crypto', { params: { symbols: symbols.join(',') } });
    return response.data;
  },

  getCryptoQuote: async (symbol) => {
    const response = await api.get('/markets/crypto', { params: { symbols: symbol } });
    return { success: response.data.success, data: response.data.data?.[0] || null };
  },

  getCryptoHistory: async (symbol, days = 30) => {
    // Use the same history endpoint as stocks for now (generates synthetic data)
    const response = await api.get('/markets/stocks/history', { params: { symbol, days } });
    return response.data;
  }
};

// AI Chat API
export const aiAPI = {
  sendMessage: async (message, sessionId, portfolioContext = null) => {
    const response = await api.post('/ai/chat', {
      message,
      sessionId,
      portfolioContext
    });
    return response.data;
  },
  
  generatePortfolioHistory: async (currentValue, days, portfolioType = 'mixed') => {
    const response = await api.post('/ai/generate-portfolio-history', {
      currentValue,
      days,
      portfolioType
    });
    return response.data;
  }
};

// Generate sparkline data helper (local calculation)
export const generateSparkline = () => {
  const points = 20;
  const data = [];
  let value = 100;
  for (let i = 0; i < points; i++) {
    value += (Math.random() - 0.5) * 10;
    data.push(value);
  }
  return data;
};

// Generate historical data helper (local calculation)
export const generateHistoricalData = (days = 30) => {
  const data = [];
  let value = 50000;
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    value += (Math.random() - 0.45) * 2000;
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value)
    });
  }
  return data;
};

export default api;