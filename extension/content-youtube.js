// YouTube GATE CSE Lecture Detector & Real-Time Sync Content Script

const DESKTOP_API_BASE = 'http://127.0.0.1:49222';

const TOPIC_PATTERNS = [
  // Discrete & Engg Maths
  { subjectId: 'dm', subjectName: 'Discrete Mathematics', topicName: 'Discrete Mathematics Complete Revision / One-Shot', keywords: ['discrete mathematics', 'discrete maths', 'discrete math', 'discrete one shot', 'graph theory', 'combinatorics', 'poset', 'recurrence relation', 'propositional logic', 'predicate logic'] },
  { subjectId: 'em', subjectName: 'Engineering Mathematics', topicName: 'Engineering Mathematics', keywords: ['engineering mathematics', 'engineering maths', 'linear algebra', 'eigenvalue', 'eigenvector', 'cayley hamilton', 'calculus', 'probability', 'bayes theorem', 'poisson distribution', 'normal distribution'] },

  // OS
  { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'Memory Management & Paging', keywords: ['paging', 'page table', 'multilevel paging', 'tlb', 'virtual memory', 'emat', 'inverted page'] },
  { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'Deadlocks & Banker\'s Algorithm', keywords: ['deadlock', 'deadlocks', 'banker', 'resource allocation graph', 'safe sequence'] },
  { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'CPU Scheduling', keywords: ['cpu scheduling', 'round robin', 'sjf', 'fcfs', 'srtf', 'priority scheduling'] },
  { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'Process Synchronization & Semaphores', keywords: ['semaphore', 'semaphores', 'critical section', 'peterson', 'producer consumer', 'readers writers', 'dining philosophers'] },
  { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'Disk Scheduling & File Systems', keywords: ['disk scheduling', 'c-scan', 'scan scheduling', 'look scheduling', 'sstf', 'file systems'] },
  { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'Operating Systems Complete Revision / One-Shot', keywords: ['operating systems', 'operating system', 'os one shot', 'os marathon'] },

  // TOC
  { subjectId: 'toc', subjectName: 'Theory of Computation', topicName: 'Finite Automata (DFA/NFA)', keywords: ['dfa', 'nfa', 'minimal dfa', 'finite automata', 'state equivalence', 'state minimization'] },
  { subjectId: 'toc', subjectName: 'Theory of Computation', topicName: 'Regular Expressions & Languages', keywords: ['regular expression', 'regular language', 'closure property of regular', 'pumping lemma'] },
  { subjectId: 'toc', subjectName: 'Theory of Computation', topicName: 'CFG & Pushdown Automata', keywords: ['context free grammar', 'cfg', 'pda', 'pushdown automata', 'cfl', 'dcfl'] },
  { subjectId: 'toc', subjectName: 'Theory of Computation', topicName: 'Turing Machines & Decidability', keywords: ['turing machine', 'decidability', 'halting problem', 'rice theorem', 'undecidable'] },
  { subjectId: 'toc', subjectName: 'Theory of Computation', topicName: 'Theory of Computation Complete Revision / One-Shot', keywords: ['theory of computation', 'toc', 'automata one shot', 'toc marathon'] },

  // COA
  { subjectId: 'coa', subjectName: 'COA', topicName: 'Instruction Pipelining & Hazards', keywords: ['pipelining', 'pipeline hazard', 'structural hazard', 'data dependency', 'branch penalty', 'speedup'] },
  { subjectId: 'coa', subjectName: 'COA', topicName: 'Cache Memory Hierarchy', keywords: ['cache memory', 'direct mapped', 'set associative', 'fully associative', 'cache miss', 'tag bits'] },
  { subjectId: 'coa', subjectName: 'COA', topicName: 'Addressing Modes & Machine Instructions', keywords: ['addressing modes', 'instruction format', 'effective address'] },
  { subjectId: 'coa', subjectName: 'COA', topicName: 'Computer Organization Complete Revision / One-Shot', keywords: ['computer organization', 'computer architecture', 'coa one shot', 'coa marathon'] },

  // DBMS
  { subjectId: 'dbms', subjectName: 'Databases (DBMS)', topicName: 'Functional Dependencies & Normalization', keywords: ['functional dependency', 'normalization', 'bcnf', '3nf', '2nf', 'minimal cover', 'canonical cover', 'lossless decomposition'] },
  { subjectId: 'dbms', subjectName: 'Databases (DBMS)', topicName: 'Relational Algebra & SQL', keywords: ['relational algebra', 'tuple relational calculus', 'sql join', 'nested query', 'correlated subquery', 'sql'] },
  { subjectId: 'dbms', subjectName: 'Databases (DBMS)', topicName: 'Transactions & Concurrency Control', keywords: ['serializability', 'conflict serializable', 'view serializable', '2pl', 'two phase locking', 'acid properties'] },
  { subjectId: 'dbms', subjectName: 'Databases (DBMS)', topicName: 'Indexing & B/B+ Trees', keywords: ['b tree', 'b+ tree', 'dense index', 'sparse index', 'index allocation'] },
  { subjectId: 'dbms', subjectName: 'Databases (DBMS)', topicName: 'Databases Complete Revision / One-Shot', keywords: ['dbms', 'databases', 'database one shot', 'dbms marathon'] },

  // Computer Networks
  { subjectId: 'cn', subjectName: 'Computer Networks', topicName: 'Flow Control & Sliding Window', keywords: ['sliding window', 'go-back-n', 'selective repeat', 'stop and wait', 'propagation delay'] },
  { subjectId: 'cn', subjectName: 'Computer Networks', topicName: 'IP Addressing, Subnetting & CIDR', keywords: ['subnetting', 'cidr', 'subnet mask', 'supernetting', 'ipv4 header', 'nat', 'ip address'] },
  { subjectId: 'cn', subjectName: 'Computer Networks', topicName: 'Routing Protocols', keywords: ['distance vector', 'link state', 'dijkstra routing', 'count to infinity', 'rip', 'ospf', 'bgp'] },
  { subjectId: 'cn', subjectName: 'Computer Networks', topicName: 'Transport Layer (TCP/UDP)', keywords: ['tcp 3-way handshake', 'congestion control', 'slow start', 'tcp header', 'udp'] },
  { subjectId: 'cn', subjectName: 'Computer Networks', topicName: 'Computer Networks Complete Revision / One-Shot', keywords: ['computer networks', 'computer network', 'cn one shot', 'cn marathon'] },

  // Algorithms & DS
  { subjectId: 'algo', subjectName: 'Algorithms', topicName: 'Asymptotic Analysis & Recurrences', keywords: ['asymptotic notation', 'master theorem', 'time complexity', 'recurrence relation'] },
  { subjectId: 'algo', subjectName: 'Algorithms', topicName: 'Dynamic Programming', keywords: ['dynamic programming', '0/1 knapsack', 'lcs', 'matrix chain multiplication', 'bellman'] },
  { subjectId: 'algo', subjectName: 'Algorithms', topicName: 'Graph Algorithms & MST', keywords: ['dijkstra', 'kruskal', 'prim', 'bfs', 'dfs', 'topological sort', 'bellman ford'] },
  { subjectId: 'algo', subjectName: 'Algorithms', topicName: 'Algorithms Complete Revision / One-Shot', keywords: ['algorithms one shot', 'algorithms marathon', 'algorithm'] },
  { subjectId: 'ds', subjectName: 'Programming and Data Structures', topicName: 'Trees & Binary Search Trees', keywords: ['binary search tree', 'bst', 'avl tree', 'tree traversal', 'inorder', 'preorder'] },
  { subjectId: 'ds', subjectName: 'Programming and Data Structures', topicName: 'Data Structures Complete Revision / One-Shot', keywords: ['data structures', 'dsa one shot', 'c programming'] },

  // Digital Logic
  { subjectId: 'dl', subjectName: 'Digital Logic', topicName: 'Boolean Algebra & K-Maps', keywords: ['k-map', 'karnaugh map', 'boolean minimization', 'sop', 'pos'] },
  { subjectId: 'dl', subjectName: 'Digital Logic', topicName: 'Sequential Circuits & Counters', keywords: ['flip-flop', 'flip flop', 'jk flip flop', 'synchronous counter', 'mod counter'] },
  { subjectId: 'dl', subjectName: 'Digital Logic', topicName: 'Digital Logic Complete Revision / One-Shot', keywords: ['digital logic one shot', 'digital logic marathon', 'digital electronics'] },

  // Compiler Design
  { subjectId: 'cd', subjectName: 'Compiler Design', topicName: 'Parsing (LL & LR)', keywords: ['ll(1)', 'first and follow', 'lr(0)', 'slr', 'clr', 'lalr', 'parsing table', 'shift reduce'] },
  { subjectId: 'cd', subjectName: 'Compiler Design', topicName: 'SDT & Code Optimization', keywords: ['syntax directed translation', 'sdt', 'intermediate code', 'basic block', 'three address code'] },
  { subjectId: 'cd', subjectName: 'Compiler Design', topicName: 'Compiler Design Complete Revision / One-Shot', keywords: ['compiler design one shot', 'compiler design marathon', 'compiler'] }
];

const GATE_CHANNELS = [
  'gate smashers', 'amit khurana', 'go classes', 'knowledge gate', 'unacademy',
  'vishal rawtiya', 'ravindrababu ravula', 'vishvadeep gothi', 'made easy', 'neso academy', 
  'sanchit jain', 'deva sir', 'rbr', 'physics wallah', 'pw', 'geeksforgeeks', 'nptel',
  'prepflix', 'applied gate', 'computer science', 'gate academy', 'engineers hub', 'gate wallah'
];

let lastLoggedUrl = '';
let activeWatchSeconds = 0;
let hasSentInitialDetection = false;

// Robust title extractor for modern YouTube SPA
function getCleanYouTubeTitle() {
  const cleanStr = (s) => (s || '')
    .replace(/^\(\d+\)\s*/, '') // Remove (83), (1), etc.
    .replace(/\s*-\s*YouTube$/i, '')
    .trim();

  const selectors = [
    'h1.ytd-watch-metadata yt-formatted-string',
    'h1.ytd-watch-metadata',
    '#title h1 yt-formatted-string',
    '#title h1',
    'ytd-watch-metadata h1'
  ];

  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.textContent && cleanStr(el.textContent).length > 3) {
      return cleanStr(el.textContent);
    }
  }

  // Document title fallback (always available immediately)
  if (document.title && document.title.length > 3) {
    const clean = cleanStr(document.title);
    if (clean && clean.toLowerCase() !== 'youtube') {
      return clean;
    }
  }

  const metaTitle = document.querySelector('meta[name="title"]')?.content ||
                    document.querySelector('meta[property="og:title"]')?.content;
  if (metaTitle && cleanStr(metaTitle).length > 3) return cleanStr(metaTitle);

  return '';
}

// Channel extractor
function getCleanChannelName() {
  const selectors = [
    '#owner #channel-name a',
    '#channel-name a',
    '#owner #channel-name',
    '#upload-info #channel-name',
    'ytd-channel-name yt-formatted-string'
  ];

  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.textContent && el.textContent.trim()) {
      return el.textContent.trim();
    }
  }

  const metaChannel = document.querySelector('link[itemprop="name"]')?.getAttribute('content');
  if (metaChannel && metaChannel.trim()) return metaChannel.trim();

  return '';
}

// Core detection logic
function analyzeCurrentVideo() {
  if (!window.location.pathname.includes('/watch')) return null;

  const title = getCleanYouTubeTitle();
  const channel = getCleanChannelName();
  if (!title) return null;

  const fullText = `${title} ${channel}`.toLowerCase();

  const isOneShot = /one[\s-]?shot|marathon|complete subject|full revision|crash course|most important topics|pyq|pyqs/i.test(fullText);
  const isEducationalChannel = GATE_CHANNELS.some(c => fullText.includes(c));
  const hasGateExplicit = /\bgate\b|gate\s*202\d|\bcse\b|\bcs\b/i.test(fullText);

  // Check topic match
  let matchedTopic = null;
  for (const item of TOPIC_PATTERNS) {
    if (item.keywords.some(kw => fullText.includes(kw))) {
      matchedTopic = item;
      break;
    }
  }

  // Broad subject fallback
  if (!matchedTopic && isOneShot) {
    if (fullText.includes('discrete')) matchedTopic = { subjectId: 'dm', subjectName: 'Discrete Mathematics', topicName: 'Discrete Mathematics One-Shot' };
    else if (fullText.includes('operating') || /\bos\b/.test(fullText)) matchedTopic = { subjectId: 'os', subjectName: 'Operating Systems', topicName: 'Operating Systems One-Shot' };
    else if (fullText.includes('network')) matchedTopic = { subjectId: 'cn', subjectName: 'Computer Networks', topicName: 'Computer Networks One-Shot' };
    else if (fullText.includes('database') || fullText.includes('dbms')) matchedTopic = { subjectId: 'dbms', subjectName: 'Databases (DBMS)', topicName: 'DBMS One-Shot' };
    else if (fullText.includes('algorithm')) matchedTopic = { subjectId: 'algo', subjectName: 'Algorithms', topicName: 'Algorithms One-Shot' };
    else if (fullText.includes('data structure') || /\bdsa\b/.test(fullText)) matchedTopic = { subjectId: 'ds', subjectName: 'Programming and Data Structures', topicName: 'Data Structures One-Shot' };
    else if (fullText.includes('theory of computation') || /\btoc\b/.test(fullText)) matchedTopic = { subjectId: 'toc', subjectName: 'Theory of Computation', topicName: 'TOC One-Shot' };
    else if (fullText.includes('compiler') || /\bcd\b/.test(fullText)) matchedTopic = { subjectId: 'cd', subjectName: 'Compiler Design', topicName: 'Compiler Design One-Shot' };
    else if (fullText.includes('architecture') || /\bcoa\b/.test(fullText)) matchedTopic = { subjectId: 'coa', subjectName: 'COA', topicName: 'COA One-Shot' };
    else if (fullText.includes('digital') || /\bdl\b/.test(fullText)) matchedTopic = { subjectId: 'dl', subjectName: 'Digital Logic', topicName: 'Digital Logic One-Shot' };
    else if (fullText.includes('math')) matchedTopic = { subjectId: 'em', subjectName: 'Engineering Mathematics', topicName: 'Engineering Mathematics One-Shot' };
    else if (fullText.includes('aptitude') || /\bga\b/.test(fullText)) matchedTopic = { subjectId: 'ga', subjectName: 'General Aptitude', topicName: 'General Aptitude One-Shot' };
  }

  const isGateLecture = Boolean((matchedTopic || isOneShot || isEducationalChannel) && (hasGateExplicit || isEducationalChannel || matchedTopic));
  if (!isGateLecture) return null;

  return {
    subjectId: matchedTopic ? matchedTopic.subjectId : 'dm',
    subjectName: matchedTopic ? matchedTopic.subjectName : 'GATE CSE Lecture',
    topicName: matchedTopic ? matchedTopic.topicName : (isOneShot ? 'One-Shot Subject Revision' : 'Educational GATE Lecture'),
    videoTitle: title,
    channelName: channel,
    videoUrl: window.location.href,
    isOneShot: isOneShot
  };
}

function extractVideoDurationSeconds() {
  const video = document.querySelector('video');
  if (video && !isNaN(video.duration) && isFinite(video.duration) && video.duration > 0) {
    return Math.round(video.duration);
  }
  const durEl = document.querySelector('.ytp-time-duration');
  if (durEl && durEl.textContent) {
    const parts = durEl.textContent.trim().split(':').map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
  }
  const metaDur = document.querySelector('meta[itemprop="duration"]')?.content;
  if (metaDur) {
    const h = (metaDur.match(/(\d+)H/) || [])[1] || 0;
    const m = (metaDur.match(/(\d+)M/) || [])[1] || 0;
    const s = (metaDur.match(/(\d+)S/) || [])[1] || 0;
    const total = parseInt(h, 10) * 3600 + parseInt(m, 10) * 60 + parseInt(s, 10);
    if (total > 0) return total;
  }
  return 0;
}

function formatDurationHuman(seconds) {
  if (!seconds || seconds <= 0) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) {
    return `${h} hour${h > 1 ? 's' : ''} ${m} min${m !== 1 ? 's' : ''}`;
  }
  return `${m} min${m !== 1 ? 's' : ''}`;
}

// Real-Time Dispatch to Desktop App and Extension Background
async function dispatchLectureToApp(lecture, isPlaying = true) {
  const video = document.querySelector('video');
  const dur = extractVideoDurationSeconds();
  const cur = video && !isNaN(video.currentTime) ? Math.round(video.currentTime) : 0;
  const isVideoPaused = video ? (video.paused || video.ended) : !isPlaying;

  const payload = {
    ...lecture,
    isPlaying: !isVideoPaused,
    isPaused: isVideoPaused,
    durationSeconds: dur,
    currentTimeSeconds: cur,
    remainingSeconds: Math.max(0, dur - cur),
    formattedDuration: formatDurationHuman(dur),
    watchedSeconds: activeWatchSeconds,
    timestamp: new Date().toISOString()
  };

  // 1. Send to background script
  try {
    chrome.runtime.sendMessage({
      type: 'GATE_LECTURE_DETECTED',
      payload
    });
  } catch (e) {}

  // 2. Direct real-time fetch to local desktop app
  try {
    await fetch(`${DESKTOP_API_BASE}/api/lecture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    // Desktop app will sync when opened
  }

  // 3. Show floating toast notification on YouTube page
  if (!hasSentInitialDetection) {
    hasSentInitialDetection = true;
    showFloatingNotification(payload.videoTitle, payload.subjectName, payload.formattedDuration);
  }
}

function showFloatingNotification(title, subject) {
  let toast = document.getElementById('gate-tracker-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'gate-tracker-toast';
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999999;
      background: rgba(15, 23, 42, 0.95);
      backdrop-filter: blur(8px);
      color: #38bdf8;
      border: 1.5px solid #0284c7;
      padding: 12px 18px;
      border-radius: 14px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 12px 30px -5px rgba(0,0,0,0.7);
      display: flex;
      align-items: center;
      gap: 12px;
      max-width: 420px;
      animation: fadeIn 0.3s ease-out;
    `;
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#10b981; box-shadow:0 0 8px #10b981; flex-shrink:0;"></span>
    <div style="min-width:0;">
      <div style="color:#ffffff; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">⚡ Focus Timer Started • ${subject}</div>
      <div style="color:#94a3b8; font-size:11px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Synced: ${title}</div>
    </div>
  `;

  setTimeout(() => {
    if (toast) toast.remove();
  }, 6000);
}

let boundVideoElement = null;

function setupVideoEventListeners() {
  const video = document.querySelector('video');
  if (!video || video === boundVideoElement) return;
  boundVideoElement = video;

  const handleVideoPlaybackChange = (isPlaying) => {
    const lecture = analyzeCurrentVideo();
    if (!lecture) return;
    dispatchLectureToApp(lecture, isPlaying);
  };

  video.addEventListener('play', () => handleVideoPlaybackChange(true));
  video.addEventListener('pause', () => handleVideoPlaybackChange(false));
  video.addEventListener('seeking', () => {
    const isPlaying = !video.paused && !video.ended;
    handleVideoPlaybackChange(isPlaying);
  });
}

function runMonitorCycle() {
  const currentUrl = window.location.href;
  if (!currentUrl.includes('/watch')) {
    lastLoggedUrl = '';
    hasSentInitialDetection = false;
    boundVideoElement = null;
    return;
  }

  setupVideoEventListeners();

  const lecture = analyzeCurrentVideo();
  if (!lecture) return;

  const video = document.querySelector('video');
  const isVideoPlaying = video && !video.paused && !video.ended && video.currentTime > 0.5;

  // New video detected
  if (lastLoggedUrl !== currentUrl) {
    lastLoggedUrl = currentUrl;
    activeWatchSeconds = 0;
    hasSentInitialDetection = false;

    // Immediately dispatch detection in real time!
    dispatchLectureToApp(lecture, isVideoPlaying);
  }

  if (isVideoPlaying) {
    activeWatchSeconds += 1.5;
    // Send periodic update every 15s to keep watch time synced
    if (Math.floor(activeWatchSeconds) % 15 < 2) {
      dispatchLectureToApp(lecture, true);
    }
  }
}

// Start continuous polling loop (1.5 seconds)
if (checkInterval) clearInterval(checkInterval);
checkInterval = setInterval(runMonitorCycle, 1500);

// Hook into YouTube SPA navigation events
window.addEventListener('yt-navigate-finish', () => {
  lastLoggedUrl = '';
  hasSentInitialDetection = false;
  setTimeout(runMonitorCycle, 500);
});

window.addEventListener('yt-page-data-updated', () => {
  setTimeout(runMonitorCycle, 500);
});

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(runMonitorCycle, 1000);
});
