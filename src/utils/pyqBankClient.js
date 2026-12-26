// Shared PYQ Bank, Answer Grading, Screenshot Upload, & Coach Bridge Helpers
import { getLocalDateKey } from './storage';

export function normalizeAnswer(raw, qType) {
  let s = String(raw || '')
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[()]/g, '')
    .replace(/(\d)\.\s+(?=\d)/g, '$1.')
    .replace(/%$/g, '')
    .trim();
  if (!s) return '';
  if (s === 'mta' || s === 'bonus') return 'mta';
  const ratioMatch = s.match(/^(-?\d+(?:\.\d+)?)\s*:\s*(-?\d+(?:\.\d+)?)$/);
  if (ratioMatch && ratioMatch[1] === ratioMatch[2]) return ratioMatch[1];
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return s;
  if (qType === 'MSQ' || /^[a-d\s,.;:/&|+-]+$/.test(s)) {
    const letters = Array.from(new Set(s.match(/[a-d]/g) || [])).sort();
    if (letters.length > 0) return letters.join(',');
  }
  return s.replace(/\s+/g, ' ');
}

export function answersMatch(userRaw, keyRaw, qType) {
  if (!keyRaw) return false;
  const kClean = String(keyRaw || '')
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[()]/g, '')
    .replace(/(\d)\.\s+(?=\d)/g, '$1.')
    .replace(/%$/g, '')
    .trim();

  if (kClean === 'mta' || kClean === 'bonus') return true;

  // Support NAT numeric range keys like "2.9 to 3.1" or "15.00 - 16.00"
  const rng = kClean.match(/^(-?\d+(?:\.\d+)?)\s*(?:to|-)\s*(-?\d+(?:\.\d+)?)$/);
  if (rng) {
    const lo = Math.min(Number(rng[1]), Number(rng[2]));
    const hi = Math.max(Number(rng[1]), Number(rng[2]));
    const uNum = Number(normalizeAnswer(userRaw, 'NAT'));
    if (Number.isFinite(lo) && Number.isFinite(hi) && Number.isFinite(uNum)) {
      return uNum >= lo - 0.01 && uNum <= hi + 0.01;
    }
  }

  const u = normalizeAnswer(userRaw, qType);
  const k = normalizeAnswer(keyRaw, qType);
  if (!u || !k) return false;
  if (u === k) return true;
  const uNum = Number(u);
  const kNum = Number(k);
  if (Number.isFinite(uNum) && Number.isFinite(kNum)) {
    return Math.abs(uNum - kNum) <= 0.01;
  }
  return false;
}

export function getApiBase() {
  if (typeof window === 'undefined') return 'http://127.0.0.1:49222';
  const host = window.location.hostname || '127.0.0.1';
  return window.location.protocol.startsWith('http') && host !== 'localhost'
    ? `http://${host}:49222`
    : 'http://127.0.0.1:49222';
}

export function openLinkSafe(url) {
  if (!url) return;
  if (window.electronAPI && window.electronAPI.openExternalUrl) {
    window.electronAPI.openExternalUrl(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export async function fetchPyqBankIndex() {
  if (window.electronAPI?.getPyqBankIndex) {
    return await window.electronAPI.getPyqBankIndex();
  }
  const res = await fetch(`${getApiBase()}/api/pyq-bank/index`);
  return res.ok ? await res.json() : { totalChapters: 0, totalQuestions: 0, chapters: [] };
}

export async function fetchPyqBankQuestions(query = {}) {
  if (window.electronAPI?.getPyqBankQuestions) {
    return await window.electronAPI.getPyqBankQuestions(query);
  }
  const params = new URLSearchParams();
  if (query.subjectId) params.set('subjectId', query.subjectId);
  if (query.chapterId) params.set('chapterId', query.chapterId);
  if (query.ids?.length) params.set('ids', query.ids.join(','));
  if (query.search) params.set('search', query.search);
  params.set('limit', String(query.limit || 120));
  const res = await fetch(`${getApiBase()}/api/pyq-bank/questions?${params.toString()}`);
  return res.ok ? await res.json() : { totalMatched: 0, questions: [] };
}

export async function uploadWorkingScreenshot(questionId, base64DataUrl) {
  if (window.electronAPI?.saveWorkingScreenshot) {
    return await window.electronAPI.saveWorkingScreenshot({ questionId, base64DataUrl });
  }
  const res = await fetch(`${getApiBase()}/api/coach/screenshot`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, base64DataUrl })
  });
  return res.json();
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function readClipboardImageDataUrl() {
  if (window.electronAPI?.readClipboardImage) {
    try {
      const nativeRes = await window.electronAPI.readClipboardImage();
      if (nativeRes?.ok && nativeRes.base64DataUrl) return nativeRes;
    } catch {
      // Fall back to navigator clipboard / HTTP
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const base64DataUrl = await blobToDataUrl(blob);
          return { ok: true, base64DataUrl };
        }
      }
    } catch {
      // Permission or unsupported in current context; try local server clipboard endpoint
    }
  }
  try {
    const res = await fetch(`${getApiBase()}/api/coach/clipboard-image`);
    if (res.ok) return await res.json();
  } catch {
    // Ignore
  }
  return { ok: false, error: 'No image found on clipboard. Copy or snip a screenshot first, or click Upload Working SS.' };
}

export function buildVideoAndGoLinks(q) {
  if (!q) return { yt: '', go: '', hasDedicatedVideo: false, pwGateTag: '' };
  const snippet = (q.stem || '').replace(/\s+/g, ' ').trim().slice(0, 72);
  const cleanTag = (q.gateTag || q.chapterTitle || '')
    .replace(/\b(?:MCQ|MSQ|NAT)\b/gi, '')
    .replace(/\(\s*\d+\s*-?\s*MARKS?\s*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const ytQuery = cleanTag.toLowerCase().includes('gate')
    ? `${cleanTag} ${q.chapterTitle || ''} ${snippet}`
    : `GATE CSE ${cleanTag} ${q.chapterTitle || ''} ${snippet}`;
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ytQuery.trim())}`;
  return {
    yt: q.pwVideoUrl || youtubeSearchUrl,
    youtubeSearchUrl,
    hasDedicatedVideo: Boolean(q.pwVideoUrl),
    pwGateTag: q.pwGateTag || '',
    go: `https://www.google.com/search?q=${encodeURIComponent(`site:gateoverflow.in ${(q.stem || '').slice(0, 90)}`)}`
  };
}

export async function getCoachConfig() {
  if (window.electronAPI?.getCoachConfig) {
    return await window.electronAPI.getCoachConfig();
  }
  const res = await fetch(`${getApiBase()}/api/coach/config`);
  return res.ok ? await res.json() : { hasKey: false, source: 'none', maskedPreview: '' };
}

export async function saveCoachConfig({ geminiApiKey }) {
  if (window.electronAPI?.saveCoachConfig) {
    return await window.electronAPI.saveCoachConfig({ geminiApiKey });
  }
  const res = await fetch(`${getApiBase()}/api/coach/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ geminiApiKey })
  });
  return res.json();
}

export async function askCoachApi(payload) {
  if (window.electronAPI?.askCoach) {
    return await window.electronAPI.askCoach(payload);
  }
  const res = await fetch(`${getApiBase()}/api/coach/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function fetchCoachMissionState() {
  if (window.electronAPI?.getCoachMission) {
    return await window.electronAPI.getCoachMission();
  }
  const res = await fetch(`${getApiBase()}/api/coach/mission`);
  return res.ok ? await res.json() : { bridge: null, missionPlan: null };
}

export async function runEodMissionRefresh(payload = {}) {
  if (window.electronAPI?.runEodRefresh) {
    return await window.electronAPI.runEodRefresh(payload);
  }
  const res = await fetch(`${getApiBase()}/api/coach/eod-refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export function buildMistakeEntry(q, userAnswer, qSeconds = 0, opts = {}) {
  const ansStr = opts.userAnswerOverride || userAnswer || (opts.unattempted ? 'Unattempted' : '?');
  const keyStr = q.answer || '?';
  const defaultRemedy = opts.unattempted
    ? (q.hint || q.solution
        ? `Unattempted in timed exam — ${q.hint || q.solution}`
        : 'Unattempted in timed exam — review concept & re-solve in Mistake Vault.')
    : (q.hint || q.solution || 'Review solution & book formula.');
  return {
    id: `err_${q.id}_${Date.now()}${opts.idSuffix !== undefined ? `_${opts.idSuffix}` : ''}`,
    bankQuestionId: q.id,
    subjectId: q.subjectId || 'dbms',
    topicName: `${q.chapterTitle} · Q${q.qNum}${opts.topicSuffix || ''}`,
    userAnswer: ansStr,
    correctAnswer: keyStr,
    questionSnippet: (q.stem || '').slice(0, 200),
    category: opts.category || (opts.unattempted || qSeconds > 180 ? 'time' : 'conceptual'),
    remedy: (opts.remedy || defaultRemedy).slice(0, 240),
    attemptCount: 1,
    failCount: 1,
    attemptHistory: [{ date: getLocalDateKey(), answer: ansStr, correct: false }],
    date: getLocalDateKey(),
    resolved: false
  };
}
