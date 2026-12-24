import React, { useState, useEffect } from 'react';
import DesktopWidget from './DesktopWidget';
import { loadStoredData, computeAdaptiveGoal } from '../utils/storage';

export default function DesktopWidgetApp() {
  const [appData, setAppData] = useState(() => loadStoredData());
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLog = appData.logs?.[todayStr] || { totalSeconds: 0 };
  const effectiveGoalHours = computeAdaptiveGoal(appData.logs, appData.settings);

  // Calculate initial streak
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const log = appData.logs?.[dStr];
      if (log && log.totalSeconds >= 3 * 3600) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return Math.max(0, streak);
  };

  // Listen for storage changes from main window to keep initial data fresh
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'gate2027_data' && e.newValue) {
        try {
          const fresh = JSON.parse(e.newValue);
          if (fresh) setAppData(fresh);
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <DesktopWidget
      todaySeconds={todayLog.totalSeconds || 0}
      settings={{ ...appData.settings, dailyGoalHours: effectiveGoalHours }}
      streakDays={calculateStreak()}
    />
  );
}
