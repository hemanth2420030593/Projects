import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Watchlist from './pages/Watchlist';
import GlobalPortfolio from './pages/GlobalPortfolio';
import CryptoPortfolio from './pages/CryptoPortfolio';
import Insights from './pages/Insights';
import Settings from './pages/Settings';
import AIChat from './components/AIChat';
import NotificationToast from './components/NotificationToast';

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <BrowserRouter>
      <div className="App min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-500">
        <div className="flex">
          <Sidebar />
          <main className="flex-1 ml-20 lg:ml-72 p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Dashboard theme={theme} />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/portfolio-global" element={<GlobalPortfolio />} />
                <Route path="/portfolio-crypto" element={<CryptoPortfolio />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/settings" element={<Settings theme={theme} toggleTheme={toggleTheme} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
        <AIChat />
        <NotificationToast />
      </div>
    </BrowserRouter>
  );
}

export default App;


