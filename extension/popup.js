const DESKTOP_API_BASE = 'http://127.0.0.1:49222';

document.addEventListener('DOMContentLoaded', async () => {
  await updateStatus();
  await renderScreentime();
  await renderLectures();

  document.getElementById('syncBtn').addEventListener('click', async () => {
    const btn = document.getElementById('syncBtn');
    btn.innerText = 'Syncing...';
    try {
      // 1. Check current active tab and send immediately if it's a GATE lecture
      const activeTabLecture = await getActiveTabLecture();
      if (activeTabLecture) {
        await fetch(`${DESKTOP_API_BASE}/api/lecture`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(activeTabLecture)
        }).catch(() => {});
      }

      // 2. Trigger background script manual sync
      await chrome.runtime.sendMessage({ type: 'MANUAL_SYNC' });
      await updateStatus();
      await renderLectures();

      btn.innerText = '✅ Synced with Desktop App!';
      setTimeout(() => btn.innerText = '⚡ Sync with Desktop App', 2500);
    } catch (e) {
      btn.innerText = 'Sync Complete';
      setTimeout(() => btn.innerText = '⚡ Sync with Desktop App', 2500);
    }
  });
});

async function updateStatus() {
  const dot = document.getElementById('statusDot');
  const text = document.getElementById('statusText');
  try {
    const res = await fetch(`${DESKTOP_API_BASE}/api/status`);
    if (res.ok) {
      dot.className = 'status-dot connected';
      text.innerText = 'App Connected';
      return;
    }
  } catch (e) {}
  dot.className = 'status-dot';
  text.innerText = 'App Offline (Queuing)';
}

async function renderScreentime() {
  const today = new Date().toISOString().split('T')[0];
  const storageKey = `screentime_${today}`;
  const data = await chrome.storage.local.get([storageKey]);
  const stats = data[storageKey] || {};

  let totalSecs = 0;
  const sortedDomains = Object.entries(stats).sort((a, b) => b[1] - a[1]);

  sortedDomains.forEach(([d, s]) => totalSecs += s);

  const hours = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  document.getElementById('totalScreentime').innerText = `${hours}h ${mins}m`;

  const domainListEl = document.getElementById('domainList');
  domainListEl.innerHTML = '';

  const studyDomains = ['room.examgoal.com', 'examgoal.com', 'onlinetestseriesmadeeasy.in', 'geeksforgeeks.org', 'nptel.ac.in'];

  sortedDomains.slice(0, 5).forEach(([dom, sec]) => {
    const isStudy = studyDomains.some(sd => dom.includes(sd));
    const m = Math.floor(sec / 60);
    const item = document.createElement('div');
    item.className = `domain-item ${isStudy ? 'domain-study' : ''}`;
    item.innerHTML = `
      <span>${isStudy ? '🎯 ' : ''}${dom}</span>
      <span>${m}m</span>
    `;
    domainListEl.appendChild(item);
  });
}

function cleanVideoTitle(rawTitle) {
  if (!rawTitle) return '';
  return rawTitle
    .replace(/^\(\d+\)\s*/, '') // Remove (83), (1), etc.
    .replace(/\s*-\s*YouTube$/i, '')
    .trim();
}

async function getActiveTabLecture() {
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab && activeTab.url && activeTab.url.includes('youtube.com/watch')) {
      const clean = cleanVideoTitle(activeTab.title || '');
      const isGate = /\bgate\b|discrete|operating|algorithm|data structure|theory of computation|toc|compiler|coa|network|dbms|digital|math|aptitude|one[\s-]?shot/i.test(clean);
      if (isGate && clean.length > 3) {
        return {
          videoTitle: clean,
          videoUrl: activeTab.url,
          subjectId: clean.toLowerCase().includes('discrete') ? 'dm' : 'gate',
          subjectName: 'GATE CSE Lecture',
          topicName: 'YouTube Lecture Watch Session',
          timestamp: new Date().toISOString()
        };
      }
    }
  } catch (e) {}
  return null;
}

async function renderLectures() {
  const data = await chrome.storage.local.get(['allLectures']);
  const lectures = data.allLectures || [];
  const listEl = document.getElementById('lectureList');

  // Check if current tab is an active YouTube lecture
  const activeTabLecture = await getActiveTabLecture();

  // If active, also immediately post to desktop app
  if (activeTabLecture) {
    fetch(`${DESKTOP_API_BASE}/api/lecture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(activeTabLecture)
    }).catch(() => {});
  }

  if (lectures.length === 0 && !activeTabLecture) return;

  listEl.innerHTML = '';

  if (activeTabLecture) {
    const liveItem = document.createElement('div');
    liveItem.className = 'lecture-item';
    liveItem.style.border = '1px solid #10b981';
    liveItem.style.background = 'rgba(16, 185, 129, 0.12)';
    liveItem.innerHTML = `
      <div class="lecture-topic" style="color: #34d399; font-weight: 700;">🔴 CURRENTLY WATCHING &bull; LIVE SYNCED</div>
      <div class="lecture-title" style="color: #ffffff; font-weight: 700;">${activeTabLecture.videoTitle}</div>
    `;
    listEl.appendChild(liveItem);
  }

  lectures.slice(0, 4).forEach((lec) => {
    if (activeTabLecture && lec.videoUrl === activeTabLecture.videoUrl) return;
    const item = document.createElement('div');
    item.className = 'lecture-item';
    item.innerHTML = `
      <div class="lecture-topic">${lec.subjectName || 'GATE CSE'} &bull; ${lec.topicName || 'Revision'}</div>
      <div class="lecture-title">${cleanVideoTitle(lec.videoTitle)}</div>
    `;
    listEl.appendChild(item);
  });
}
