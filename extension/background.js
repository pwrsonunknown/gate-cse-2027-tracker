// Background Service Worker for Brave / Chromium Extension
// Fully privileged extension worker: Bypasses page Mixed Content & PNA restrictions

const DESKTOP_API_BASE = 'http://127.0.0.1:49222';

let activeTabId = null;
let activeDomain = null;
let lastActiveTimestamp = Date.now();
let lastSyncedVideoUrl = '';

// Subject mapping keywords for background tab detection
const SUBJECT_KEYWORDS = [
  { id: 'dm', name: 'Discrete Mathematics', keywords: ['discrete mathematics', 'discrete maths', 'discrete math', 'discrete', 'graph theory', 'combinatorics', 'poset', 'recurrence relation', 'propositional logic'] },
  { id: 'em', name: 'Engineering Mathematics', keywords: ['engineering mathematics', 'engineering maths', 'linear algebra', 'eigenvalue', 'calculus', 'probability'] },
  { id: 'os', name: 'Operating Systems', keywords: ['operating systems', 'operating system', 'paging', 'deadlock', 'semaphores', 'cpu scheduling', 'virtual memory', 'disk scheduling', 'banker'] },
  { id: 'toc', name: 'Theory of Computation', keywords: ['theory of computation', 'toc', 'automata', 'finite automata', 'dfa', 'nfa', 'regular expression', 'pushdown', 'turing machine'] },
  { id: 'coa', name: 'Computer Organization & Architecture', keywords: ['computer organization', 'coa', 'pipelining', 'cache memory', 'addressing modes', 'computer architecture'] },
  { id: 'dbms', name: 'Databases (DBMS)', keywords: ['dbms', 'database', 'sql', 'normalization', 'bcnf', 'relational algebra', 'indexing', 'transactions'] },
  { id: 'cn', name: 'Computer Networks', keywords: ['computer networks', 'computer network', 'sliding window', 'subnetting', 'cidr', 'routing', 'tcp', 'udp', 'congestion control'] },
  { id: 'algo', name: 'Algorithms', keywords: ['algorithms', 'algorithm', 'dynamic programming', 'dijkstra', 'asymptotic analysis', 'master theorem', 'knapsack'] },
  { id: 'ds', name: 'Programming & Data Structures', keywords: ['data structures', 'dsa', 'c programming', 'binary tree', 'linked list', 'stack', 'queue'] },
  { id: 'dl', name: 'Digital Logic', keywords: ['digital logic', 'boolean logic', 'k-map', 'flip-flop', 'counters', 'multiplexer'] },
  { id: 'cd', name: 'Compiler Design', keywords: ['compiler design', 'compiler', 'parsing', 'll(1)', 'lr(0)', 'slr', 'syntax directed translation', 'sdt'] },
  { id: 'ga', name: 'General Aptitude', keywords: ['general aptitude', 'aptitude', 'verbal ability', 'quantitative aptitude'] }
];

// Helper to clean notification numbers and YouTube suffix
function cleanVideoTitle(rawTitle) {
  if (!rawTitle) return '';
  return rawTitle
    .replace(/^\(\d+\)\s*/, '') // Remove (83), (1), etc.
    .replace(/\s*-\s*YouTube$/i, '')
    .trim();
}

function parseGateLectureFromTab(title, url) {
  if (!url || !url.includes('youtube.com/watch') || !title) return null;

  const cleanTitle = cleanVideoTitle(title);
  if (cleanTitle.length < 4 || cleanTitle.toLowerCase() === 'youtube') return null;

  const lower = cleanTitle.toLowerCase();
  const isGate = /\bgate\b|gate\s*202\d|\bcse\b|\bcs\b/i.test(lower);
  const isOneShot = /one[\s-]?shot|marathon|complete subject|full revision|crash course|most important topics|pyq/i.test(lower);

  let matchedSub = null;
  for (const sub of SUBJECT_KEYWORDS) {
    if (sub.keywords.some(kw => lower.includes(kw))) {
      matchedSub = sub;
      break;
    }
  }

  // Broad check
  if (!isGate && !matchedSub && !isOneShot) return null;

  const subjectId = matchedSub ? matchedSub.id : 'dm';
  const subjectName = matchedSub ? matchedSub.name : 'GATE CSE Lecture';
  const topicName = matchedSub ? `${matchedSub.name} Study Session` : (isOneShot ? 'Complete Subject Scope / One-Shot' : 'GATE Revision');

  return {
    subjectId,
    subjectName,
    topicName,
    videoTitle: cleanTitle,
    videoUrl: url,
    isOneShot,
    timestamp: new Date().toISOString()
  };
}

// Auto-inject content script into open YouTube tabs on install/startup
chrome.runtime.onInstalled.addListener(async () => {
  try {
    const tabs = await chrome.tabs.query({ url: "*://*.youtube.com/*" });
    for (const tab of tabs) {
      if (tab.id && chrome.scripting) {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["content-youtube.js"]
        }).catch(() => {});
      }
    }
  } catch (e) {}
});

// Track active tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await recordCurrentDomainTime();
  activeTabId = activeInfo.tabId;
  try {
    const tab = await chrome.tabs.get(activeTabId);
    setDomainFromUrl(tab.url);
    checkAndSendLectureTab(tab);
  } catch (e) {}
});

// Track URL & Title updates in tabs
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    recordCurrentDomainTime();
    setDomainFromUrl(changeInfo.url);
  }
  
  // Inspect whenever title or URL becomes available
  if (changeInfo.title || changeInfo.url || changeInfo.status === 'complete') {
    checkAndSendLectureTab(tab);
  }
});

function checkAndSendLectureTab(tab) {
  if (!tab || !tab.url || !tab.title) return;
  const lecture = parseGateLectureFromTab(tab.title, tab.url);
  if (lecture) {
    handleLectureDetected(lecture);
  }
}

// Periodic alarm to flush screentime every 1 minute
chrome.alarms.create('flushScreentime', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'flushScreentime') {
    await recordCurrentDomainTime();
    await syncWithDesktopApp();
  }
});

function setDomainFromUrl(url) {
  lastActiveTimestamp = Date.now();
  if (!url || url.startsWith('chrome://') || url.startsWith('brave://')) {
    activeDomain = null;
    return;
  }
  try {
    const parsed = new URL(url);
    activeDomain = parsed.hostname;
  } catch (e) {
    activeDomain = null;
  }
}

async function recordCurrentDomainTime() {
  if (!activeDomain) return;

  const now = Date.now();
  const elapsedSeconds = Math.round((now - lastActiveTimestamp) / 1000);
  lastActiveTimestamp = now;

  if (elapsedSeconds <= 0 || elapsedSeconds > 300) return; // ignore huge gaps / sleep

  const today = new Date().toISOString().split('T')[0];
  const storageKey = `screentime_${today}`;

  const data = await chrome.storage.local.get([storageKey, 'totalScreentimeToday']);
  const dayStats = data[storageKey] || {};

  dayStats[activeDomain] = (dayStats[activeDomain] || 0) + elapsedSeconds;

  await chrome.storage.local.set({
    [storageKey]: dayStats,
    lastActiveDomain: activeDomain
  });
}

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GATE_LECTURE_DETECTED') {
    handleLectureDetected(message.payload);
    sendResponse({ success: true });
  } else if (message.type === 'MANUAL_SYNC') {
    syncWithDesktopApp().then(() => sendResponse({ success: true }));
    return true; // Keep channel open for async response
  }
});

async function handleLectureDetected(lecture) {
  if (!lecture || !lecture.videoUrl) return;

  const data = await chrome.storage.local.get(['pendingLectures', 'allLectures']);
  const pending = data.pendingLectures || [];
  const all = data.allLectures || [];

  // Update storage
  if (!all.some(l => l.videoUrl === lecture.videoUrl)) {
    all.unshift(lecture);
  }
  if (!pending.some(l => l.videoUrl === lecture.videoUrl)) {
    pending.unshift(lecture);
  }
  await chrome.storage.local.set({ pendingLectures: pending, allLectures: all });

  // Real-time dispatch to desktop app immediately
  sendLectureToDesktop(lecture);
}

async function sendLectureToDesktop(lecture) {
  try {
    await fetch(`${DESKTOP_API_BASE}/api/lecture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lecture)
    });
  } catch (e) {
    // Desktop app may be closed; saved in local storage for later sync
  }
}

async function syncWithDesktopApp() {
  const today = new Date().toISOString().split('T')[0];
  const storageKey = `screentime_${today}`;
  const data = await chrome.storage.local.get([storageKey, 'pendingLectures']);
  const dayStats = data[storageKey] || {};
  const pending = data.pendingLectures || [];

  try {
    // 1. Send screentime
    await fetch(`${DESKTOP_API_BASE}/api/screentime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, domains: dayStats })
    });

    // 2. Also check if active tab is currently a YouTube GATE lecture
    try {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (activeTab && activeTab.url && activeTab.title) {
        const activeLecture = parseGateLectureFromTab(activeTab.title, activeTab.url);
        if (activeLecture) {
          await fetch(`${DESKTOP_API_BASE}/api/lecture`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(activeLecture)
          });
        }
      }
    } catch (tabErr) {}

    // 3. Send any pending lectures
    if (pending.length > 0) {
      for (const lec of pending) {
        await fetch(`${DESKTOP_API_BASE}/api/lecture`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lec)
        });
      }
      await chrome.storage.local.set({ pendingLectures: [] });
    }
  } catch (err) {
    // Desktop app offline - will retry on next alarm
  }
}
