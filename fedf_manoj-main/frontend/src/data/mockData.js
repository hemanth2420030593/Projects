// Mock data for stocks and crypto
export const mockStocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.25, change: 2.45, changePercent: 1.39, volume: '58.2M', marketCap: '2.78T', country: 'US', sector: 'Technology' },
  { symbol: 'MSFT', name: 'Microsoft Corp', price: 405.63, change: -3.21, changePercent: -0.79, volume: '24.1M', marketCap: '3.01T', country: 'US', sector: 'Technology' },
  { symbol: 'GOOGL', name: 'Alphabet Inc', price: 142.87, change: 4.12, changePercent: 2.97, volume: '31.5M', marketCap: '1.79T', country: 'US', sector: 'Technology' },
  { symbol: 'TSLA', name: 'Tesla Inc', price: 248.92, change: -8.45, changePercent: -3.28, volume: '112.3M', marketCap: '789.2B', country: 'US', sector: 'Automotive' },
  { symbol: 'AMZN', name: 'Amazon.com Inc', price: 186.54, change: 5.67, changePercent: 3.13, volume: '45.8M', marketCap: '1.92T', country: 'US', sector: 'Consumer' },
  { symbol: 'NVDA', name: 'NVIDIA Corp', price: 875.28, change: 18.92, changePercent: 2.21, volume: '42.7M', marketCap: '2.16T', country: 'US', sector: 'Technology' },
  { symbol: 'META', name: 'Meta Platforms', price: 512.34, change: -6.78, changePercent: -1.31, volume: '18.9M', marketCap: '1.32T', country: 'US', sector: 'Technology' },
  { symbol: 'NFLX', name: 'Netflix Inc', price: 687.45, change: 12.34, changePercent: 1.83, volume: '5.2M', marketCap: '295.8B', country: 'US', sector: 'Entertainment' },
  { symbol: 'BABA', name: 'Alibaba Group', price: 78.92, change: -1.45, changePercent: -1.80, volume: '22.4M', marketCap: '201.5B', country: 'China', sector: 'E-commerce' },
  { symbol: 'SAP', name: 'SAP SE', price: 198.76, change: 3.45, changePercent: 1.77, volume: '1.8M', marketCap: '234.5B', country: 'Germany', sector: 'Technology' }
];

export const mockCrypto = [
  { symbol: 'BTC', name: 'Bitcoin', price: 67234.56, change: 1245.78, changePercent: 1.89, volume: '28.5B', marketCap: '1.32T', category: 'crypto' },
  { symbol: 'ETH', name: 'Ethereum', price: 3567.89, change: -87.34, changePercent: -2.39, volume: '15.2B', marketCap: '428.9B', category: 'crypto' },
  { symbol: 'SOL', name: 'Solana', price: 142.67, change: 8.92, changePercent: 6.67, volume: '2.8B', marketCap: '64.8B', category: 'crypto' },
  { symbol: 'BNB', name: 'Binance Coin', price: 598.23, change: 12.45, changePercent: 2.13, volume: '1.9B', marketCap: '89.7B', category: 'crypto' },
  { symbol: 'ADA', name: 'Cardano', price: 0.6234, change: 0.0145, changePercent: 2.38, volume: '456M', marketCap: '22.1B', category: 'crypto' },
  { symbol: 'AVAX', name: 'Avalanche', price: 38.92, change: -1.23, changePercent: -3.06, volume: '687M', marketCap: '15.2B', category: 'crypto' },
  { symbol: 'DOT', name: 'Polkadot', price: 7.84, change: 0.34, changePercent: 4.53, volume: '234M', marketCap: '10.5B', category: 'crypto' }
];

export const allAssets = [...mockStocks, ...mockCrypto];

// Generate sparkline data for mini charts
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

// Generate historical data for portfolio chart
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

export const marketNews = [
  { title: 'Tech stocks rally on AI optimism', time: '2h ago', impact: 'positive' },
  { title: 'Fed signals potential rate cuts', time: '5h ago', impact: 'positive' },
  { title: 'Crypto market volatility increases', time: '8h ago', impact: 'neutral' },
  { title: 'Energy sector faces headwinds', time: '1d ago', impact: 'negative' }
];