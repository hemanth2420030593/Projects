import React from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Moon, Sun, RefreshCw, Bell, Shield, User } from 'lucide-react';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';

const Settings = ({ theme, toggleTheme }) => {
  const [refreshRate, setRefreshRate] = React.useState(() => {
    return localStorage.getItem('refreshRate') || '10';
  });
  const [notifications, setNotifications] = React.useState(() => {
    return localStorage.getItem('notifications') === 'true';
  });
  const [priceAlerts, setPriceAlerts] = React.useState(() => {
    return localStorage.getItem('priceAlerts') === 'true';
  });

  const handleRefreshRateChange = (value) => {
    setRefreshRate(value);
    localStorage.setItem('refreshRate', value);
  };

  const handleNotificationsChange = (checked) => {
    setNotifications(checked);
    localStorage.setItem('notifications', checked);
  };

  const handlePriceAlertsChange = (checked) => {
    setPriceAlerts(checked);
    localStorage.setItem('priceAlerts', checked);
  };

  const settingsSections = [
    {
      title: 'Appearance',
      icon: theme === 'dark' ? Moon : Sun,
      items: [
        {
          label: 'Theme',
          description: 'Switch between light and dark mode',
          component: (
            <div className="flex items-center gap-3">
              <Sun className="w-4 h-4 text-slate-500" />
              <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
              <Moon className="w-4 h-4 text-slate-500" />
            </div>
          )
        }
      ]
    },
    {
      title: 'Data & Updates',
      icon: RefreshCw,
      items: [
        {
          label: 'Refresh Rate',
          description: 'How often market data updates',
          component: (
            <Select value={refreshRate} onValueChange={handleRefreshRateChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 seconds</SelectItem>
                <SelectItem value="10">10 seconds</SelectItem>
                <SelectItem value="30">30 seconds</SelectItem>
                <SelectItem value="60">1 minute</SelectItem>
              </SelectContent>
            </Select>
          )
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          label: 'Enable Notifications',
          description: 'Show market alerts and updates',
          component: (
            <Switch checked={notifications} onCheckedChange={handleNotificationsChange} />
          )
        },
        {
          label: 'Price Alerts',
          description: 'Alert when prices change ±5%',
          component: (
            <Switch checked={priceAlerts} onCheckedChange={handlePriceAlertsChange} />
          )
        }
      ]
    },
    {
      title: 'Account',
      icon: User,
      items: [
        {
          label: 'Profile',
          description: 'Manage your account settings',
          component: (
            <Button variant="outline" size="sm">Edit Profile</Button>
          )
        },
        {
          label: 'Security',
          description: 'Password and authentication',
          component: (
            <Button variant="outline" size="sm">Manage</Button>
          )
        }
      ]
    }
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
          <SettingsIcon className="w-8 h-8" />
          Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Customize your AstraStocks experience
        </p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingsSections.map((section, sectionIndex) => {
          const SectionIcon = section.icon;
          return (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sectionIndex * 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <SectionIcon className="w-5 h-5 text-blue-500" />
                </div>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
                  {section.title}
                </h2>
              </div>

              <div className="space-y-6">
                {section.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="flex items-center justify-between py-4 border-b border-slate-200 dark:border-slate-700 last:border-0"
                  >
                    <div className="flex-1">
                      <Label className="text-base font-medium text-slate-800 dark:text-white">
                        {item.label}
                      </Label>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {item.description}
                      </p>
                    </div>
                    <div>
                      {item.component}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* About Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
            About AstraStocks
          </h2>
        </div>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <p>Version 1.0.0</p>
          <p>Real-time market intelligence dashboard</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-4">
            © 2025 StockScope. All market data is for demonstration purposes.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Settings;