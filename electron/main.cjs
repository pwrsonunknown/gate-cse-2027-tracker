const { app, BrowserWindow, ipcMain, screen, Tray, Menu, Notification, powerSaveBlocker, nativeImage, shell, clipboard } = require('electron');
const path = require('path');
const http = require('http');
const https = require('https');
const fs = require('fs');
const os = require('os');
const coachBridge = require('./coachBridge.cjs');

app.isQuitting = false;

// Helper: Create System Tray icon & background context menu
function createTray() {
  if (tray) return;

  // Generate 16x16 crisp transparent PNG tray icon with blue indicator
  const base64Icon = 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAZDEVYdFNvZnR3YXJlAEFkb2JlIEltYWdlUmVhZHlxyWU8AAAAVElEQVR42mNkYPjPQAAYsQBmID4PxQxADGT/Z2AE4v9A/J+BASSAGYhBDEhmoACIGUgwA0yD1A0wA0yD1A0wA0yD1A0wA0yD1A0wEw2D1Aw0wAABBgA8YQ4jQ7vWngAAAABJRU5ErkJggg==';
  const iconImage = nativeImage.createFromBuffer(Buffer.from(base64Icon, 'base64'));

  tray = new Tray(iconImage);
  tray.setToolTip('GATE CSE 2027 Tracker v2.0 (Background Active)');

  const updateTrayMenu = () => {
    const isAutoStart = app.getLoginItemSettings().openAtLogin;
    const info = getWifiSyncInfo();

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '🚀 Open GATE Tracker',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
          } else {
            createMainWindow();
          }
        }
      },
      {
        label: '🔲 Toggle Desktop Widget',
        click: () => {
          if (widgetWindow && !widgetWindow.isDestroyed()) {
            if (widgetWindow.isVisible()) widgetWindow.hide();
            else widgetWindow.show();
          } else {
            createWidgetWindow();
          }
        }
      },
      { type: 'separator' },
      {
        label: `📶 Wi-Fi Sync Server: ${info.primaryIp}:${info.port}`,
        enabled: false
      },
      {
        label: '⚡ Run on Windows Startup',
        type: 'checkbox',
        checked: isAutoStart,
        click: (item) => {
          app.setLoginItemSettings({ openAtLogin: item.checked });
        }
      },
      { type: 'separator' },
      {
        label: '❌ Exit GATE Tracker Completely',
        click: () => {
          app.isQuitting = true;
          if (widgetWindow && !widgetWindow.isDestroyed()) widgetWindow.close();
          if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
          if (httpServer) try { httpServer.close(); } catch(e) {}
          app.quit();
        }
      }
    ]);

    tray.setContextMenu(contextMenu);
  };

  updateTrayMenu();

  tray.on('double-click', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    } else {
      createMainWindow();
    }
  });
}

// Ensure Chromium NEVER throttles timers, rendering, or background tabs/windows
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

// Hardware GPU Acceleration for NVIDIA RTX 3060 Laptop GPU + AMD Ryzen 7 5800H
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('use-angle', 'd3d11');
app.commandLine.appendSwitch('enable-webgl');
app.commandLine.appendSwitch('enable-webgl2');
app.commandLine.appendSwitch('enable-accelerated-2d-canvas');
app.commandLine.appendSwitch('enable-accelerated-video-decode');
app.commandLine.appendSwitch('enable-features', 'VaapiVideoDecoder,CanvasOopRasterization,WebAssemblySimd,SharedArrayBuffer');

let mainWindow = null;
let widgetWindow = null;
let tray = null;
let httpServer = null;
let powerSaveBlockerId = null;

// Single instance handling
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      createMainWindow();
    } else {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
    if (widgetWindow && !widgetWindow.isDestroyed()) {
      widgetWindow.show();
    }
  });
}

// In-memory store for pending lectures, screentime, & Wi-Fi state sync
let pendingLectures = [];
let browserScreentime = {};
let sseClients = [];
let latestMasterState = {
  isRunning: false,
  isPomoRunning: false,
  isStopwatchRunning: false,
  timerMode: 'pomodoro',
  runningMode: 'pomodoro',
  secondsLeft: 1500,
  stopwatchSeconds: 0,
  formattedDisplay: '25:00',
  activeTopic: 'GATE CSE Focus',
  timestamp: Date.now()
};

// Full App Data Store (Persisted to disk for instant Wi-Fi tablet sync even when main window is hidden)
let latestFullData = null;
const syncStoreFile = path.join(app.getPath('userData'), 'gate2027_sync_store.json');
const syncAutoBakFile = path.join(app.getPath('userData'), 'gate2027_sync_store.autobak.json');
const coachBridgeFile = path.join(app.getPath('userData'), 'coach_bridge.json');
const coachPlanFile = path.join(app.getPath('userData'), 'coach_mission_plan.json');
const coachConfigFile = path.join(app.getPath('userData'), 'coach_api_config.json');
const pyqBankFile = path.join(app.getPath('userData'), 'gfg_pyq_bank.json');
const pyqPagesDir = path.join(app.getPath('userData'), 'gfg_pages');
const pyqCropsDir = path.join(app.getPath('userData'), 'gfg_q_crops');
const coachScreenshotsDir = path.join(app.getPath('userData'), 'coach_screenshots');
const syllabusSourceFile = path.join(__dirname, '../src/data/syllabus.js');
let cachedPyqBank = null;
let cachedPyqBankMtime = 0;
let lastSelfWriteAt = 0;

function syncCoachBridgeFiles(storeData) {
  try {
    const plan = coachBridge.readJsonSafe(coachPlanFile, null);
    const bridge = coachBridge.buildCoachBridge(storeData || {}, {
      syllabusFilePath: syllabusSourceFile,
      missionPlan: plan
    });
    coachBridge.writeJsonAtomic(coachBridgeFile, bridge, true);
    return { bridge, missionPlan: plan };
  } catch (e) {
    console.warn('[Coach Bridge] Failed updating coach_bridge.json:', e);
    return { bridge: null, missionPlan: null };
  }
}

function getCoachMissionBundle() {
  const store = latestFullData || coachBridge.readJsonSafe(syncStoreFile, {}) || {};
  const plan = coachBridge.readJsonSafe(coachPlanFile, null);
  let bridge = coachBridge.readJsonSafe(coachBridgeFile, null);
  if (!bridge) {
    bridge = coachBridge.buildCoachBridge(store, { syllabusFilePath: syllabusSourceFile, missionPlan: plan });
    coachBridge.writeJsonAtomic(coachBridgeFile, bridge, true);
  }
  return { bridge, missionPlan: plan };
}

async function handleRunEodRefresh({ trigger = 'manual', override = null } = {}) {
  let store = latestFullData;
  if (fs.existsSync(syncStoreFile)) {
    try {
      store = JSON.parse(fs.readFileSync(syncStoreFile, 'utf8'));
    } catch {}
  }
  store = store && typeof store === 'object' ? { ...store } : {};
  const existingPlan = coachBridge.readJsonSafe(coachPlanFile, {}) || {};
  const bridge = coachBridge.buildCoachBridge(store, { syllabusFilePath: syllabusSourceFile, missionPlan: existingPlan });
  let nextPlan = coachBridge.computeDynamicEodPlan({ storeData: store, bridge, existingPlan, override, trigger });

  // Optionally enrich verdict & directives with Gemini EOD critique if official key is configured
  const { key: apiKey } = getEffectiveGeminiKey();
  if (apiKey && !override) {
    try {
      const prompt = [
        'You are an expert, strict GATE CSE EOD Mission Planner.',
        'Analyze this compact progress summary and return crisp end-of-day dynamic goal adjustment:',
        JSON.stringify({ bridge, draftPlan: { nextGoalHours: nextPlan.dynamicDailyGoalHours, prioritySubjects: nextPlan.prioritySubjects } }),
        'Reply ONLY JSON: {"dailyGoalHours": number(4.0..8.5), "prioritySubjects": [3 short ids like "dbms","ga","os"], "eodVerdict": "1-2 sentence verdict", "directives": ["3-4 concrete tasks for tomorrow"]}'
      ].join('\n\n');
      const raw = await callGeminiHttp(apiKey, {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.25, responseMimeType: 'application/json' }
      });
      const parsed = JSON.parse(raw);
      nextPlan = coachBridge.computeDynamicEodPlan({
        storeData: store,
        bridge,
        existingPlan,
        override: parsed,
        trigger: `${trigger}_gemini`
      });
    } catch (e) {
      console.warn('[EOD Gemini Critique] Fell back to deterministic EOD plan:', e.message);
    }
  }

  coachBridge.writeJsonAtomic(coachPlanFile, nextPlan, true);

  // Sync dynamic daily goal back cleanly without clobbering any logs/syllabus/PYQs
  const updatedStore = {
    ...store,
    settings: {
      ...(store.settings || {}),
      dailyGoalHours: nextPlan.dynamicDailyGoalHours
    }
  };
  persistFullData(updatedStore);
  const refreshedBridge = coachBridge.buildCoachBridge(updatedStore, {
    syllabusFilePath: syllabusSourceFile,
    missionPlan: nextPlan
  });
  coachBridge.writeJsonAtomic(coachBridgeFile, refreshedBridge, true);

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('coach-store-updated', updatedStore);
    mainWindow.webContents.send('coach-mission-updated', { bridge: refreshedBridge, missionPlan: nextPlan });
  }
  return { ok: true, bridge: refreshedBridge, missionPlan: nextPlan };
}

function readSavedCoachKey() {
  try {
    if (fs.existsSync(coachConfigFile)) {
      const cfg = JSON.parse(fs.readFileSync(coachConfigFile, 'utf8'));
      return String(cfg.geminiApiKey || '').trim();
    }
  } catch (e) {
    console.warn('[Coach Config] Failed to read:', e);
  }
  return '';
}

function getEffectiveGeminiKey() {
  const envKey = String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (envKey) return { key: envKey, source: 'env' };
  const fileKey = readSavedCoachKey();
  if (fileKey) return { key: fileKey, source: 'saved' };
  return { key: '', source: 'none' };
}

function getCoachConfigStatus() {
  const { key, source } = getEffectiveGeminiKey();
  return {
    hasKey: Boolean(key),
    source,
    maskedPreview: key.length >= 6 ? `••••${key.slice(-4)}` : (key ? '••••' : '')
  };
}

function saveCoachConfigToDisk({ geminiApiKey } = {}) {
  const trimmed = String(geminiApiKey ?? '').trim();
  const tmp = coachConfigFile + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ geminiApiKey: trimmed }, null, 2), 'utf8');
  fs.renameSync(tmp, coachConfigFile);
  return getCoachConfigStatus();
}

function callGeminiHttp(apiKey, requestBody) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(requestBody);
    const req = https.request(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 30000
      },
      (res) => {
        let data = '';
        res.on('data', (c) => { data += c; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode && res.statusCode >= 400) {
              reject(new Error(parsed?.error?.message || `Gemini API HTTP ${res.statusCode}`));
              return;
            }
            const text = parsed?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim() || '';
            resolve(text);
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('Gemini request timed out')); });
    req.write(payload);
    req.end();
  });
}

async function handleAskCoach({ questionId, sprintId, userAnswer = '', stuckNote = '', workingScreenshotPath = '', requestReveal = false } = {}) {
  const bank = loadPyqBank();
  const bq = (bank.questions || []).find((q) => q.id === questionId);
  const { key: apiKey } = getEffectiveGeminiKey();

  // Ensure we load the latest disk store first so MCP/UI state stays aligned
  let store = latestFullData;
  if (fs.existsSync(syncStoreFile)) {
    try {
      store = JSON.parse(fs.readFileSync(syncStoreFile, 'utf8'));
    } catch {}
  }
  store = store && typeof store === 'object' ? { ...store } : {};
  const sprints = Array.isArray(store.pyqSprints) ? [...store.pyqSprints] : [];
  const idx = sprints.findIndex((s) => (questionId && s.bankQuestionId === questionId) || (sprintId && s.id === sprintId) || (questionId && s.id === questionId));
  const nowIso = new Date().toISOString();

  const effectivePath = workingScreenshotPath || (idx >= 0 ? sprints[idx].workingScreenshotPath : '') || '';
  const hasWorkingOrNote = Boolean(effectivePath || (stuckNote && stuckNote.trim()));

  if (!apiKey) {
    const nextStatus = hasWorkingOrNote ? 'stuck_review' : 'submitted';
    const queueMsg = hasWorkingOrNote
      ? 'Submitted working screenshot/note to Coach MCP (`get_stuck_workings`). Paste the Coach Ping in Antigravity chat — the answer will auto-update here.'
      : 'Submitted answer to Coach MCP (`get_coach_snapshot`). Paste the Coach Ping in Antigravity chat — feedback will auto-appear here.';
    if (idx >= 0) {
      sprints[idx] = {
        ...sprints[idx],
        userAnswer: userAnswer || sprints[idx].userAnswer || '',
        stuckNote: stuckNote || sprints[idx].stuckNote || '',
        workingScreenshotPath: effectivePath || undefined,
        status: nextStatus,
        submittedToCoachAt: nowIso,
        coachFeedback: queueMsg,
        updatedAt: nowIso
      };
    } else if (bq) {
      sprints.push({
        id: sprintId || `sprint_${bq.id}`,
        bankQuestionId: bq.id,
        subjectId: bq.subjectId,
        chapter: bq.chapterTitle,
        qNum: bq.qNum,
        bookPage: bq.bookPage,
        pdfPage: bq.pdfPage,
        qType: bq.qType,
        topicTag: (bq.stem || '').slice(0, 90),
        officialAnswer: bq.answer,
        userAnswer: userAnswer || '',
        stuckNote: stuckNote || '',
        workingScreenshotPath: effectivePath || undefined,
        status: nextStatus,
        submittedToCoachAt: nowIso,
        coachFeedback: queueMsg,
        updatedAt: nowIso
      });
    }
    store.pyqSprints = sprints;
    persistFullData(store);
    return { ok: true, mode: 'mcp_queue', status: nextStatus, coachFeedback: queueMsg, updatedAt: nowIso };
  }

  // Gemini direct multimodal coaching inside app!
  const qDesc = bq
    ? `Question (${bq.chapterTitle} Q${bq.qNum}, ${bq.qType}, ${bq.gateTag}):\n${bq.stem}\nOptions: ${JSON.stringify(bq.options || {})}\nOfficial Answer Key: ${bq.answer}\nOfficial Book Solution: ${bq.solution || bq.hint || 'N/A'}`
    : `Question ID: ${questionId || sprintId}`;

  const promptText = [
    'You are an expert, strict GATE CSE Coach.',
    qDesc,
    `Student typed answer: "${userAnswer || '(none)'}"`,
    `Student stuck note: "${stuckNote || '(none)'}"`,
    effectivePath ? 'A handwritten tablet working screenshot is attached.' : 'No screenshot attached.',
    requestReveal
      ? 'The student requested full step-by-step diagnosis and official solution explanation.'
      : 'If a screenshot/step has a mistake, pinpoint WHICH exact step/relation/arrow is wrong and give a sharp hint to fix it WITHOUT spoiling the final answer option unless their typed answer is already correct.',
    'Reply ONLY in JSON: {"verdict":"correct|hint|wrong","feedback":"concise 2-4 bullet plain-text coaching reply"}'
  ].join('\n\n');

  const parts = [{ text: promptText }];
  if (effectivePath && fs.existsSync(effectivePath)) {
    try {
      const ext = path.extname(effectivePath).toLowerCase();
      const mimeType = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
      parts.push({
        inlineData: {
          mimeType,
          data: fs.readFileSync(effectivePath).toString('base64')
        }
      });
    } catch {}
  }

  const rawReply = await callGeminiHttp(apiKey, {
    contents: [{ role: 'user', parts }],
    generationConfig: { temperature: 0.25, responseMimeType: 'application/json' }
  });

  let verdict = 'hint';
  let coachFeedback = rawReply;
  try {
    const parsed = JSON.parse(rawReply);
    if (parsed.verdict && ['correct', 'hint', 'wrong'].includes(parsed.verdict)) {
      verdict = parsed.verdict;
    }
    if (parsed.feedback) coachFeedback = parsed.feedback;
  } catch {}

  if (idx >= 0) {
    sprints[idx] = {
      ...sprints[idx],
      userAnswer: userAnswer || sprints[idx].userAnswer || '',
      stuckNote: stuckNote || sprints[idx].stuckNote || '',
      workingScreenshotPath: effectivePath || undefined,
      status: verdict,
      coachFeedback,
      updatedAt: nowIso
    };
  } else if (bq) {
    sprints.push({
      id: sprintId || `sprint_${bq.id}`,
      bankQuestionId: bq.id,
      subjectId: bq.subjectId,
      chapter: bq.chapterTitle,
      qNum: bq.qNum,
      bookPage: bq.bookPage,
      pdfPage: bq.pdfPage,
      qType: bq.qType,
      topicTag: (bq.stem || '').slice(0, 90),
      officialAnswer: bq.answer,
      userAnswer: userAnswer || '',
      stuckNote: stuckNote || '',
      workingScreenshotPath: effectivePath || undefined,
      status: verdict,
      coachFeedback,
      updatedAt: nowIso
    });
  }
  store.pyqSprints = sprints;
  persistFullData(store);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('coach-store-updated', store);
  }
  return { ok: true, mode: 'gemini', status: verdict, coachFeedback, updatedAt: nowIso };
}

function loadPyqBank() {
  try {
    if (fs.existsSync(pyqBankFile)) {
      const mtime = fs.statSync(pyqBankFile).mtimeMs;
      if (cachedPyqBank && cachedPyqBankMtime === mtime) return cachedPyqBank;
      cachedPyqBank = JSON.parse(fs.readFileSync(pyqBankFile, 'utf8'));
      cachedPyqBankMtime = mtime;
      return cachedPyqBank;
    }
  } catch (e) {
    console.warn('[PYQ Bank] Failed to load:', e);
  }
  return { totalChapters: 0, totalQuestions: 0, chapters: [], questions: [] };
}

function saveWorkingScreenshotToDisk({ questionId, base64DataUrl }) {
  fs.mkdirSync(coachScreenshotsDir, { recursive: true });
  const m = String(base64DataUrl || '').match(/^data:image\/(\w+);base64,(.+)$/);
  if (!m) throw new Error('Invalid image data URL');
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const safeId = String(questionId || 'working').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = path.join(coachScreenshotsDir, `${safeId}_${Date.now()}.${ext}`);
  fs.writeFileSync(filePath, Buffer.from(m[2], 'base64'));
  return filePath;
}

function queryPyqBank({ subjectId, chapterId, ids, search, limit = 80 } = {}) {
  const bank = loadPyqBank();
  const sTerm = (search || '').trim().toLowerCase();
  const idSet = Array.isArray(ids) && ids.length ? new Set(ids) : null;
  const filtered = (bank.questions || []).filter((q) => {
    if (idSet && !idSet.has(q.id)) return false;
    if (subjectId && subjectId !== 'all' && q.subjectId !== subjectId) return false;
    if (chapterId && chapterId !== 'all' && q.chapterId !== chapterId) return false;
    if (sTerm) {
      const hay = `${q.stem} ${q.chapterTitle} ${q.gateTag} Q${q.qNum}`.toLowerCase();
      if (!hay.includes(sTerm)) return false;
    }
    return true;
  });
  return {
    totalMatched: filtered.length,
    questions: filtered.slice(0, Math.min(250, Number(limit) || 80))
  };
}

try {
  if (fs.existsSync(syncStoreFile)) {
    latestFullData = JSON.parse(fs.readFileSync(syncStoreFile, 'utf8'));
    console.log('[Wi-Fi Sync Store] Loaded existing cached app data from disk.');
  }
} catch (e) {
  console.warn('[Wi-Fi Sync Store] Error reading syncStoreFile:', e);
}

function persistFullData(data) {
  if (!data) return;
  const existing = latestFullData || coachBridge.readJsonSafe(syncStoreFile, null);
  const safeData = (existing && coachBridge.hasMeaningfulProgress(existing))
    ? coachBridge.mergeSafePreservingProgress(existing, data)
    : data;
  latestFullData = safeData;
  lastSelfWriteAt = Date.now();
  try {
    const tmp = syncStoreFile + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(safeData), 'utf8');
    fs.renameSync(tmp, syncStoreFile);
    if (coachBridge.hasMeaningfulProgress(safeData)) {
      const bakTmp = syncAutoBakFile + '.tmp';
      fs.writeFileSync(bakTmp, JSON.stringify(safeData), 'utf8');
      fs.renameSync(bakTmp, syncAutoBakFile);
    }
    syncCoachBridgeFiles(safeData);
  } catch (e) {
    console.warn('[Wi-Fi Sync Store] Error saving syncStoreFile:', e);
  }
}

function startSyncStoreWatcher() {
  try {
    fs.watchFile(syncStoreFile, { interval: 1000 }, (curr, prev) => {
      if (!curr || curr.mtimeMs <= (prev ? prev.mtimeMs : 0)) return;
      if (Date.now() - lastSelfWriteAt < 1200) return;
      try {
        const raw = fs.readFileSync(syncStoreFile, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          latestFullData = parsed;
          syncCoachBridgeFiles(parsed);
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('coach-store-updated', parsed);
          }
          broadcastToSseClients({ type: 'store-updated', timestamp: Date.now() });
        }
      } catch (e) {
        // Ignore transient write errors
      }
    });
    fs.watchFile(coachPlanFile, { interval: 1200 }, (curr, prev) => {
      if (!curr || curr.mtimeMs <= (prev ? prev.mtimeMs : 0)) return;
      if (Date.now() - lastSelfWriteAt < 1200) return;
      const bundle = getCoachMissionBundle();
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('coach-mission-updated', bundle);
      }
    });
  } catch (e) {
    console.warn('[Sync Watcher] Failed to watch syncStoreFile:', e);
  }
}

// Intelligent two-way union merger for Laptop & Android Tablet
function mergeAppData(local, incoming) {
  if (!local) return incoming;
  if (!incoming) return local;

  const mergedSettings = { ...(local.settings || {}), ...(incoming.settings || {}) };

  // 1. Merge Logs
  const mergedLogs = { ...(local.logs || {}) };
  const incomingLogs = incoming.logs || {};

  for (const dateKey of Object.keys(incomingLogs)) {
    if (!mergedLogs[dateKey]) {
      mergedLogs[dateKey] = incomingLogs[dateKey];
    } else {
      const localSessions = mergedLogs[dateKey].sessions || [];
      const incomingSessions = incomingLogs[dateKey].sessions || [];
      const seen = new Set();
      const combined = [];

      for (const s of [...localSessions, ...incomingSessions]) {
        const key = s.id || s.timestamp || `${s.durationSeconds}_${s.topicName}_${s.mode}`;
        if (!seen.has(key)) {
          seen.add(key);
          combined.push(s);
        }
      }
      combined.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));

      const totalSecs = combined.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
      mergedLogs[dateKey] = {
        totalSeconds: totalSecs,
        sessions: combined
      };
    }
  }

  // 2. Merge Syllabus Progress
  const mergedProgress = { ...(local.progress || {}) };
  const incomingProgress = incoming.progress || {};

  for (const topicId of Object.keys(incomingProgress)) {
    if (!mergedProgress[topicId]) {
      mergedProgress[topicId] = incomingProgress[topicId];
    } else {
      const lp = mergedProgress[topicId];
      const ip = incomingProgress[topicId];

      const mergedSubs = { ...(lp.subtopicsProgress || {}) };
      for (const subKey of Object.keys(ip.subtopicsProgress || {})) {
        mergedSubs[subKey] = mergedSubs[subKey] || ip.subtopicsProgress[subKey];
      }

      mergedProgress[topicId] = {
        ...lp,
        ...ip,
        completed: Boolean(lp.completed || ip.completed),
        r1: Boolean(lp.r1 || ip.r1),
        r2: Boolean(lp.r2 || ip.r2),
        r3: Boolean(lp.r3 || ip.r3),
        notes: (ip.notes && ip.notes.length > (lp.notes || '').length) ? ip.notes : (lp.notes || ''),
        subtopicsProgress: mergedSubs
      };
    }
  }

  // 3. Merge Mistake Vault
  const seenMistakes = new Set((local.mistakes || []).map(m => m.id || m.title));
  const mergedMistakes = [...(local.mistakes || [])];
  for (const m of (incoming.mistakes || [])) {
    const id = m.id || m.title;
    if (!seenMistakes.has(id)) {
      seenMistakes.add(id);
      mergedMistakes.push(m);
    }
  }

  // 4. Merge Mock Tests
  const seenTests = new Set((local.mockTests || []).map(t => t.id || t.testName));
  const mergedTests = [...(local.mockTests || [])];
  for (const t of (incoming.mockTests || [])) {
    const id = t.id || t.testName;
    if (!seenTests.has(id)) {
      seenTests.add(id);
      mergedTests.push(t);
    }
  }

  // 5. Merge OneShots
  const seenOneShots = new Set((local.oneShots || []).map(v => v.id || v.videoUrl));
  const mergedOneShots = [...(local.oneShots || [])];
  for (const v of (incoming.oneShots || [])) {
    const id = v.id || v.videoUrl;
    if (!seenOneShots.has(id)) {
      seenOneShots.add(id);
      mergedOneShots.push(v);
    }
  }

  // 6. Merge Routine Days by block ID & timestamp
  const localRoutine = local.routine || {};
  const incRoutine = incoming.routine || {};
  const mergedDays = { ...(localRoutine.days || {}) };
  for (const dateKey of Object.keys(incRoutine.days || {})) {
    const incDay = incRoutine.days[dateKey];
    const locDay = mergedDays[dateKey];
    if (!locDay || !Array.isArray(locDay.blocks)) {
      mergedDays[dateKey] = incDay;
    } else {
      const bMap = new Map(locDay.blocks.map(b => [b.id, b]));
      for (const ib of (incDay.blocks || [])) {
        const lb = bMap.get(ib.id);
        if (!lb) {
          bMap.set(ib.id, ib);
        } else {
          const lt = lb.updatedAt ? Date.parse(lb.updatedAt) : 0;
          const it = ib.updatedAt ? Date.parse(ib.updatedAt) : 0;
          bMap.set(ib.id, it >= lt ? { ...lb, ...ib } : { ...ib, ...lb });
        }
      }
      mergedDays[dateKey] = {
        ...locDay,
        ...incDay,
        blocks: Array.from(bMap.values()).sort((a, b) => (a.start || '').localeCompare(b.start || ''))
      };
    }
  }

  // 7. Merge PYQ Sprints by id & timestamp
  const pyqMap = new Map((local.pyqSprints || []).map(q => [q.id, q]));
  for (const iq of (incoming.pyqSprints || [])) {
    const lq = pyqMap.get(iq.id);
    if (!lq) {
      pyqMap.set(iq.id, iq);
    } else {
      const lt = lq.updatedAt ? Date.parse(lq.updatedAt) : 0;
      const it = iq.updatedAt ? Date.parse(iq.updatedAt) : 0;
      pyqMap.set(iq.id, it >= lt ? { ...lq, ...iq } : { ...iq, ...lq });
    }
  }

  // 8. Merge Coaching Notes
  const noteMap = new Map((local.coachingNotes || []).map(n => [n.id, n]));
  for (const n of (incoming.coachingNotes || [])) {
    noteMap.set(n.id, n);
  }

  return {
    ...local,
    ...incoming,
    settings: mergedSettings,
    logs: mergedLogs,
    progress: mergedProgress,
    mistakes: mergedMistakes,
    mockTests: mergedTests,
    oneShots: mergedOneShots,
    routine: {
      activePhaseId: incRoutine.activePhaseId || localRoutine.activePhaseId || 'p1',
      days: mergedDays
    },
    pyqSprints: Array.from(pyqMap.values()),
    coachingNotes: Array.from(noteMap.values()).slice(0, 50),
    lastSyncedAt: Date.now()
  };
}

// Helper: Get local Wi-Fi & LAN IP Addresses
function getWifiSyncInfo() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  let primaryIp = '127.0.0.1';

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({ interface: name, ip: iface.address });
        if (/wi-fi|wifi|wireless|wlan/i.test(name) || primaryIp === '127.0.0.1') {
          primaryIp = iface.address;
        }
      }
    }
  }

  const port = 49222;
  const mobileUrl = `http://${primaryIp}:${port}/#mobile`;

  return {
    primaryIp,
    port,
    mobileUrl,
    addresses,
    connectedClients: sseClients.length
  };
}

// Helper: Broadcast updated state to all connected Mobile Wi-Fi Clients (SSE Stream)
function broadcastToSseClients(data) {
  latestMasterState = { ...latestMasterState, ...data, timestamp: Date.now() };
  const payload = `data: ${JSON.stringify(latestMasterState)}\n\n`;
  sseClients = sseClients.filter(res => {
    try {
      res.write(payload);
      return true;
    } catch (e) {
      return false;
    }
  });
}

// Helper: Serve static web app files to Mobile Phones over Wi-Fi
function serveStaticWebFile(req, res, distDir) {
  let reqUrl = req.url.split('?')[0];
  if (reqUrl === '/' || reqUrl === '/mobile' || reqUrl === '/#mobile') {
    reqUrl = '/index.html';
  }

  let filePath = path.join(distDir, reqUrl);
  if (!filePath.startsWith(distDir)) {
    filePath = path.join(distDir, 'index.html');
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2'
  };

  const contentType = mimeTypes[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
  fs.createReadStream(filePath).pipe(res);
}

// 1. Embedded HTTP & Wi-Fi Sync Server (Listens on 0.0.0.0 so Mobile on same Wi-Fi can sync)
function startLocalSyncServer() {
  const distDir = path.join(__dirname, '../dist');

  httpServer = http.createServer((req, res) => {
    // CORS headers so Mobile & Browser Extension can connect seamlessly
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.url === '/api/status' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', app: 'GATE_CSE_2027_DESKTOP', wifi: getWifiSyncInfo() }));
      return;
    }

    if (req.url === '/api/wifi-sync/info' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(getWifiSyncInfo()));
      return;
    }

    if (req.url === '/api/wifi-sync/status' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', wifi: getWifiSyncInfo(), state: latestMasterState }));
      return;
    }

    if (req.url === '/api/wifi-sync/stream' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });
      res.write(`data: ${JSON.stringify(latestMasterState)}\n\n`);
      sseClients.push(res);
      req.on('close', () => {
        sseClients = sseClients.filter(c => c !== res);
      });
      return;
    }

    if (req.url === '/api/wifi-sync/data' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        appData: latestFullData,
        timerState: latestMasterState,
        wifi: getWifiSyncInfo(),
        timestamp: Date.now()
      }));
      return;
    }

    if (req.url === '/api/wifi-sync/data' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const incomingData = payload.appData || payload;
          const merged = mergeAppData(latestFullData, incomingData);
          persistFullData(merged);

          // 1. Notify mainWindow so UI & state update seamlessly in real time
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('wifi-data-merged', merged);
          }

          // 2. Notify widgetWindow with updated today study progress
          const todayStr = new Date().toISOString().split('T')[0];
          const todayLog = (merged.logs && merged.logs[todayStr]) || { totalSeconds: 0 };
          const widgetPayload = {
            todaySeconds: todayLog.totalSeconds || 0,
            targetHours: (merged.settings && merged.settings.dailyGoalHours) || 6
          };
          if (widgetWindow && !widgetWindow.isDestroyed()) {
            widgetWindow.webContents.send('widget-state-sync', widgetPayload);
          }
          broadcastToSseClients(widgetPayload);

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, appData: merged, timestamp: Date.now() }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: e.message }));
        }
      });
      return;
    }

    if (req.url === '/api/wifi-sync/session' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const { session, todayDate } = JSON.parse(body);
          const dStr = todayDate || new Date().toISOString().split('T')[0];

          if (!latestFullData) latestFullData = { logs: {}, settings: {}, progress: {} };
          if (!latestFullData.logs) latestFullData.logs = {};

          const curLog = latestFullData.logs[dStr] || { totalSeconds: 0, sessions: [] };
          const newSessions = [session, ...(curLog.sessions || [])];
          const newTotal = (curLog.totalSeconds || 0) + (session.durationSeconds || 0);

          latestFullData.logs[dStr] = {
            totalSeconds: newTotal,
            sessions: newSessions
          };
          persistFullData(latestFullData);

          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('wifi-data-merged', latestFullData);
          }

          const widgetPayload = {
            todaySeconds: newTotal,
            targetHours: (latestFullData.settings && latestFullData.settings.dailyGoalHours) || 6
          };
          if (widgetWindow && !widgetWindow.isDestroyed()) {
            widgetWindow.webContents.send('widget-state-sync', widgetPayload);
          }
          broadcastToSseClients(widgetPayload);

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, todaySeconds: newTotal }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: e.message }));
        }
      });
      return;
    }

    if (req.url === '/api/wifi-sync/action' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const actionPayload = JSON.parse(body);
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('timer-action-from-widget', actionPayload);
          }
          if (widgetWindow && !widgetWindow.isDestroyed()) {
            widgetWindow.webContents.send('widget-state-sync', actionPayload);
          }
          broadcastToSseClients(actionPayload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true }));
        } catch (e) {
          res.writeHead(400);
          res.end('Invalid JSON');
        }
      });
      return;
    }

    if (req.url === '/api/lecture' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const lecture = JSON.parse(body);
          pendingLectures.unshift(lecture);

          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
            mainWindow.webContents.send('youtube-lecture-detected', lecture);
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, count: pendingLectures.length }));
        } catch (e) {
          res.writeHead(400);
          res.end('Invalid JSON');
        }
      });
      return;
    }

    if (req.url === '/api/screentime' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          browserScreentime = data;

          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('screentime-updated', data);
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true }));
        } catch (e) {
          res.writeHead(400);
          res.end('Invalid JSON');
        }
      });
      return;
    }

    if (req.url === '/api/pyq-bank/index' && req.method === 'GET') {
      const bank = loadPyqBank();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ totalChapters: bank.totalChapters, totalQuestions: bank.totalQuestions, chapters: bank.chapters }));
      return;
    }

    if (req.url.startsWith('/api/pyq-bank/questions') && req.method === 'GET') {
      const u = new URL(req.url, 'http://127.0.0.1');
      const idsParam = u.searchParams.get('ids');
      const result = queryPyqBank({
        subjectId: u.searchParams.get('subjectId'),
        chapterId: u.searchParams.get('chapterId'),
        ids: idsParam ? idsParam.split(',').filter(Boolean) : null,
        search: u.searchParams.get('search'),
        limit: u.searchParams.get('limit') || 100
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result));
      return;
    }

    if (req.url.startsWith('/api/pyq-bank/question-image/') && req.method === 'GET') {
      const rawId = decodeURIComponent(req.url.split('/').pop().split('?')[0]);
      const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
      const cropPath = path.join(pyqCropsDir, `${safeId}.jpg`);
      if (safeId && fs.existsSync(cropPath)) {
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-cache, must-revalidate' });
        fs.createReadStream(cropPath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Question crop not found');
      }
      return;
    }

    if (req.url === '/api/coach/screenshot' && req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const filePath = saveWorkingScreenshotToDisk(payload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, filePath }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      });
      return;
    }

    if (req.url === '/api/coach/clipboard-image' && req.method === 'GET') {
      try {
        const result = readClipboardImageAsDataUrl();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
      return;
    }

    if (req.url === '/api/coach/config' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(getCoachConfigStatus()));
      return;
    }

    if (req.url === '/api/coach/config' && req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body || '{}');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(saveCoachConfigToDisk(payload)));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      });
      return;
    }

    if (req.url === '/api/coach/ask' && req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', async () => {
        try {
          const payload = JSON.parse(body || '{}');
          const out = await handleAskCoach(payload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(out));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      });
      return;
    }

    if (req.url === '/api/coach/mission' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(getCoachMissionBundle()));
      return;
    }

    if (req.url === '/api/coach/eod-refresh' && req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', async () => {
        try {
          const payload = JSON.parse(body || '{}');
          const out = await handleRunEodRefresh(payload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(out));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      });
      return;
    }

    if (req.url.startsWith('/api/pyq-bank/page/') && req.method === 'GET') {
      const pageNum = parseInt(req.url.split('/').pop(), 10);
      const imgPath = path.join(pyqPagesDir, `p_${pageNum}.jpg`);
      if (Number.isFinite(pageNum) && fs.existsSync(imgPath)) {
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' });
        fs.createReadStream(imgPath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Page preview not found');
      }
      return;
    }

    // Serve Mobile Web Companion Application files over Wi-Fi
    if (fs.existsSync(distDir)) {
      serveStaticWebFile(req, res, distDir);
      return;
    }

    res.writeHead(404);
    res.end('Not Found');
  });

  const PORT = 49222;

  httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${PORT} is already in use. Local sync server running on existing instance.`);
    } else {
      console.error('Local Sync Server error:', err);
    }
  });

  // Listen on 0.0.0.0 so Mobile Devices on the same Wi-Fi network can connect!
  httpServer.listen(PORT, '0.0.0.0', () => {
    const info = getWifiSyncInfo();
    console.log(`Desktop Extension & Mobile Wi-Fi Sync Server running at http://${info.primaryIp}:${PORT}`);
  });
}

// 2. Main Desktop Window
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#090d16',
    title: 'GATE CSE 2027 Tracker v2.0 | Unchained Study Ecosystem',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false // Keep timers, audio, and vision loop active in background
    },
    autoHideMenuBar: true
  });

  const distPath = path.join(__dirname, '../dist/index.html');
  if (fs.existsSync(distPath)) {
    mainWindow.loadFile(distPath);
  } else {
    mainWindow.loadURL('http://localhost:5173');
  }

  mainWindow.webContents.on('console-message', (_event, level, message, line, sourceId) => {
    console.log(`[MainWindow Console level=${level}] ${message} (at ${sourceId}:${line})`);
  });

  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();

      if (Notification.isSupported()) {
        try {
          new Notification({
            title: 'GATE CSE 2027 Tracker',
            body: 'Tracker is active in background & system tray. Wi-Fi sync and widget remain running.'
          }).show();
        } catch (err) {}
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// 3. Desktop Home Screen Widget Window
function createWidgetWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  widgetWindow = new BrowserWindow({
    width: 320,
    height: 210,
    x: width - 340, // Position at bottom-right of desktop screen
    y: height - 230,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false // Keep widget ticking smoothly in real-time
    }
  });

  const distPath = path.join(__dirname, '../dist/index.html');
  if (fs.existsSync(distPath)) {
    widgetWindow.loadFile(distPath, { hash: 'widget' });
  } else {
    widgetWindow.loadURL('http://localhost:5173/#widget');
  }

  widgetWindow.on('closed', () => {
    widgetWindow = null;
  });
}

// IPC Handlers
ipcMain.on('toggle-widget', () => {
  if (widgetWindow) {
    if (widgetWindow.isVisible()) widgetWindow.hide();
    else widgetWindow.show();
  } else {
    createWidgetWindow();
  }
});

ipcMain.on('hide-widget', () => {
  if (widgetWindow) widgetWindow.hide();
});

ipcMain.on('open-main-window', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  } else {
    createMainWindow();
  }
});

ipcMain.on('minimize-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.minimize();
});

ipcMain.on('close-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.close();
});

ipcMain.handle('get-wifi-sync-info', () => {
  return getWifiSyncInfo();
});

ipcMain.handle('get-sync-store-data', () => {
  try {
    if (fs.existsSync(syncStoreFile)) {
      latestFullData = JSON.parse(fs.readFileSync(syncStoreFile, 'utf8'));
    }
  } catch (e) {}
  return latestFullData;
});

ipcMain.handle('get-pyq-bank-index', () => {
  const bank = loadPyqBank();
  return { totalChapters: bank.totalChapters, totalQuestions: bank.totalQuestions, chapters: bank.chapters };
});

ipcMain.handle('get-pyq-bank-questions', (_event, query = {}) => {
  return queryPyqBank(query);
});

function readClipboardImageAsDataUrl() {
  const img = clipboard.readImage();
  if (!img || img.isEmpty()) {
    return { ok: false, error: 'Clipboard does not contain an image. Copy/snip your working first.' };
  }
  const pngBuf = img.toPNG();
  if (!pngBuf || pngBuf.length === 0) {
    return { ok: false, error: 'Clipboard image buffer is empty.' };
  }
  return { ok: true, base64DataUrl: `data:image/png;base64,${pngBuf.toString('base64')}` };
}

ipcMain.handle('read-clipboard-image', () => {
  try {
    return readClipboardImageAsDataUrl();
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('save-working-screenshot', (_event, payload = {}) => {
  try {
    const filePath = saveWorkingScreenshotToDisk(payload);
    return { ok: true, filePath };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('get-coach-config', () => getCoachConfigStatus());

ipcMain.handle('save-coach-config', (_event, payload = {}) => {
  try {
    return { ok: true, ...saveCoachConfigToDisk(payload) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('ask-coach', async (_event, payload = {}) => {
  try {
    return await handleAskCoach(payload);
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('get-coach-mission', () => getCoachMissionBundle());

ipcMain.handle('run-eod-refresh', async (_event, payload = {}) => {
  try {
    return await handleRunEodRefresh(payload);
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('open-external-url', (_event, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
    return shell.openExternal(url);
  }
  return false;
});

ipcMain.on('save-full-data', (_event, data) => {
  persistFullData(data);
});

ipcMain.on('sync-state-to-widget', (_event, state) => {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('widget-state-sync', state);
  }
  broadcastToSseClients(state);
});

ipcMain.on('trigger-timer-toggle', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('timer-toggle-from-widget');
  }
});

ipcMain.on('trigger-timer-action', (_event, payload) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('timer-action-from-widget', payload);
  }
  broadcastToSseClients(payload);
});

ipcMain.on('show-streak-warning', (_event, { todayHours }) => {
  if (Notification.isSupported()) {
    const hoursLeft = Math.max(0, 3 - todayHours).toFixed(1);
    const notif = new Notification({
      title: '⚠️ Streak at Risk — GATE 2027',
      body: `Only ${todayHours.toFixed(1)}h studied today. You need ${hoursLeft}h more by midnight to keep your streak! 🔥`,
      urgency: 'critical',
      timeoutType: 'never'
    });
    notif.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }
    });
    notif.show();
  }
});

ipcMain.on('force-pause-timer', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('force-pause-timer');
  }
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('force-pause-timer');
  }
});

ipcMain.on('sentinel-alert', (_event, alertData = {}) => {
  console.log('[AI Sentinel Alert Triggered]:', alertData);

  // 1. Force halt timer on both windows immediately
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('force-pause-timer');
    mainWindow.webContents.send('sentinel-alert-broadcast', alertData);
  }
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('force-pause-timer');
    widgetWindow.webContents.send('sentinel-alert-broadcast', alertData);
  }

  // 2. Bring mainWindow in front of ANY app (lecture videos, browser, PDF viewer)
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    mainWindow.moveTop();
    mainWindow.focus();

    // After 5 seconds, restore standard window level so the student isn't trapped
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.setAlwaysOnTop(false);
      }
    }, 5000);
  }

  // 3. Ensure widget pops up on top too
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.show();
    widgetWindow.setAlwaysOnTop(true, 'screen-saver');
  }

  // 4. Windows native critical notification
  if (Notification.isSupported()) {
    const isPhone = alertData.type === 'phone_detected' || alertData.type === 'distracted_phone';
    const title = isPhone ? '🚨 SMARTPHONE DETECTED! Focus Halted' : '⚠️ AI FOCUS SENTINEL ALERT';
    const body = alertData.quote 
      ? `"${alertData.quote.text}" — ${alertData.quote.author}`
      : (alertData.body || 'Distraction detected. Timer has been paused on desktop & widget.');

    const notif = new Notification({
      title,
      body,
      urgency: 'critical',
      silent: false
    });
    notif.on('click', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });
    notif.show();
  }
});

app.whenReady().then(() => {
  try {
    powerSaveBlockerId = powerSaveBlocker.start('prevent-app-suspension');
    console.log('[Electron PowerSaveBlocker] Active with ID:', powerSaveBlockerId);
  } catch (e) {
    console.warn('[Electron PowerSaveBlocker] Error starting:', e);
  }

  startLocalSyncServer();
  startSyncStoreWatcher();
  createTray();
  createMainWindow();
  createWidgetWindow(); // create home screen widget by default!

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && app.isQuitting) {
    if (httpServer) httpServer.close();
    app.quit();
  }
});
