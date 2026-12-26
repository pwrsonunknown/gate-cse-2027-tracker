const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isDesktop: true,
  toggleWidget: () => ipcRenderer.send('toggle-widget'),
  hideWidget: () => ipcRenderer.send('hide-widget'),
  resizeWidget: (bounds) => ipcRenderer.send('resize-widget', bounds),
  openMainWindow: () => ipcRenderer.send('open-main-window'),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  closeWindow: () => ipcRenderer.send('close-window'),
  onYouTubeLecture: (callback) => ipcRenderer.on('youtube-lecture-detected', (_event, value) => callback(value)),
  onScreentimeUpdate: (callback) => ipcRenderer.on('screentime-updated', (_event, value) => callback(value)),
  syncStateToWidget: (state) => ipcRenderer.send('sync-state-to-widget', state),
  onWidgetStateUpdate: (callback) => ipcRenderer.on('widget-state-sync', (_event, value) => callback(value)),
  syncWidgetPrefs: (prefs) => ipcRenderer.send('sync-widget-prefs', prefs),
  onWidgetPrefsUpdate: (callback) => {
    const handler = (_event, value) => callback(value);
    ipcRenderer.on('widget-prefs-sync', handler);
    return () => ipcRenderer.removeListener('widget-prefs-sync', handler);
  },
  triggerTimerToggle: () => ipcRenderer.send('trigger-timer-toggle'),
  onTimerToggleFromWidget: (callback) => ipcRenderer.on('timer-toggle-from-widget', () => callback()),
  triggerTimerAction: (payload) => ipcRenderer.send('trigger-timer-action', payload),
  onTimerActionFromWidget: (callback) => ipcRenderer.on('timer-action-from-widget', (_event, value) => callback(value)),
  showStreakWarning: (todayHours) => ipcRenderer.send('show-streak-warning', { todayHours }),
  triggerSentinelAlert: (payload) => ipcRenderer.send('sentinel-alert', payload),
  onSentinelAlertBroadcast: (callback) => ipcRenderer.on('sentinel-alert-broadcast', (_event, value) => callback(value)),
  onForcePauseTimer: (callback) => ipcRenderer.on('force-pause-timer', () => callback()),
  getSyncStoreData: () => ipcRenderer.invoke('get-sync-store-data'),
  getPyqBankIndex: () => ipcRenderer.invoke('get-pyq-bank-index'),
  getPyqBankQuestions: (query) => ipcRenderer.invoke('get-pyq-bank-questions', query),
  saveWorkingScreenshot: (payload) => ipcRenderer.invoke('save-working-screenshot', payload),
  readClipboardImage: () => ipcRenderer.invoke('read-clipboard-image'),
  getCoachConfig: () => ipcRenderer.invoke('get-coach-config'),
  saveCoachConfig: (payload) => ipcRenderer.invoke('save-coach-config', payload),
  askCoach: (payload) => ipcRenderer.invoke('ask-coach', payload),
  getCoachMission: () => ipcRenderer.invoke('get-coach-mission'),
  runEodRefresh: (payload) => ipcRenderer.invoke('run-eod-refresh', payload),
  onCoachStoreUpdated: (callback) => ipcRenderer.on('coach-store-updated', (_event, value) => callback(value)),
  onCoachMissionUpdated: (callback) => ipcRenderer.on('coach-mission-updated', (_event, value) => callback(value)),
  openExternalUrl: (url) => ipcRenderer.invoke('open-external-url', url),
  pushAppDataToElectron: (data) => ipcRenderer.send('save-full-data', data)
});
