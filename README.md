# GATE CSE 2027 Tracker (`G4Gate Unchained`)

An offline-first **Windows Desktop** GATE Computer Science & IT (CSE) 2027 preparation ecosystem built with **React + Vite + Tailwind CSS + Electron + Chrome Extension** (plus a LAN Wi-Fi Companion web view for tablets).

Designed for distraction-free deep work with synchronized Pomodoro/Stopwatch timing, hour-by-hour execution schedules, schedule-linked PYQ exams, per-question isolated diagram crops, mistake resolution loops, AI-assisted step diagnosis, and Wi-Fi tablet browser sync.

---

## Core Capabilities

### 1. Unified Study Timer, Header Pill, Floating Widget & AI Sentinel
- **Master Study Timer ([TimerSuite.jsx](src/components/TimerSuite.jsx)):** Decoupled Pomodoro (`25/5/15m` customizable) and Deep Work Stopwatch with synthesized Web Audio focus sounds (rain, white noise, 10Hz binaural alpha).
- **Sticky Global Header Timer ([Header.jsx](src/components/Header.jsx)) & Floating Desktop Widget ([DesktopWidget.jsx](src/components/DesktopWidget.jsx)):** Always-visible focus readout, synced active subject/topic tag, Play/Pause controls, and daily study progress ring.
- **Question Pace Sync ([SyncedTimerBar.jsx](src/components/SyncedTimerBar.jsx)):** Starting/solving questions in Assigned Exam, PYQ Practice, or Mistake Re-Solve automatically syncs active subject context and ticks/pauses together with the Master Study Timer.
- **AI Focus Sentinel ([AISentinelPage.jsx](src/components/AISentinelPage.jsx)):** Optional webcam-based TensorFlow/COCO-SSD distraction guard that detects phone usage or desk absence and auto-pauses active timers.

### 2. Daily Routine, Triage & Once-Daily Dynamic EOD Goals
- **Hour-by-Hour Routine Timeline ([RoutineTimeline.jsx](src/components/RoutineTimeline.jsx)):** Tracks active slot, countdown left, behind-schedule alerts, one-click timer launcher, and automatic block completion when linked exam questions are finished.
- **Separated Continuous Coach Sync & EOD Refresh ([coachBridge.cjs](electron/coachBridge.cjs)):** Generates a compact `coach_bridge.json` summary (`today` metrics, per-subject syllabus %, PYQ accuracy, repeated mistakes, 14-day history) and performs an automated end-of-day goal/priority adjustment at `22:30 IST` (or on-demand) stored in `coach_mission_plan.json` without modifying completed study records.

### 3. Schedule-Linked Assigned Exam & PYQ Practice Arena
- **Assigned Exam Mode ([AssignedExamTab.jsx](src/components/AssignedExamTab.jsx)):** Binds daily routine slots directly to curated PYQ question sets with a 3-minute per-question pace timer, Unicode/MSQ/NAT-range grading (`answersMatch`), progressive hints, and Short Notes PDF links.
- **Per-Question Crops & Working Screenshot Decode:** Displays isolated question/diagram image crops (`GET /api/pyq-bank/question-image/:qid`) and supports `Ctrl+V` / **Paste SS** / drag-and-drop / file upload of tablet handwritten workings for targeted coaching.
- **Submit to Coach (`In-App Gemini API` or `MCP Live Queue`):** Optionally configure your Google AI Studio Gemini API key in **Header -> Settings** (stored privately in `coach_api_config.json`, excluded from exports) for direct multimodal step diagnosis, or use external MCP store push-back via `fs.watchFile`.
- **Generic PYQ Bank ([PyqSprintPad.jsx](src/components/PyqSprintPad.jsx)):** Searchable chapter/subject practice arena supporting MCQ, MSQ, and NAT items plus direct video/GateOverflow links.

### 4. Mistake Vault (Re-Solve to Resolve) & Analytics
- **Mistake Vault ([MistakeVault.jsx](src/components/MistakeVault.jsx)):** Deduplicates repeated question misses, highlights `Your Error -> Key`, sorts attempt-wise, and requires answering the linked question correctly in the inline **Re-Solve** modal before marking resolved.
- **365-Day Heatmap, Syllabus Tracker & Learning Curve ([SyllabusTracker.jsx](src/components/SyllabusTracker.jsx), [LearningCurve.jsx](src/components/LearningCurve.jsx), [RevisionMatrix.jsx](src/components/RevisionMatrix.jsx)):** Covers all 12 official GATE CSE subjects, `3-7-21` spaced repetition queue, One-Shot lecture checklists ([OneShotHub.jsx](src/components/OneShotHub.jsx)), and mock scorecards.

### 5. Windows Desktop App, Browser Extension & Wi-Fi Tablet Companion
- **Electron Windows Desktop Server ([electron/main.cjs](electron/main.cjs)):** Native system tray, background auto-start toggle, rolling `.autobak.json` progress protection, and a local HTTP/SSE LAN sync server (`port 49222`) enabling companion views (`/#mobile`) in any tablet/phone browser plus WebRTC peer sync ([MultiSyncHub.jsx](src/components/MultiSyncHub.jsx)).
- **Chrome Extension ([extension/](extension/)):** Syncs YouTube lecture activity and active browser screentime.
- **Automated Windows Builds:** GitHub Actions compiles the portable Windows x64 Electron application (`GATE-CSE-2027-Tracker-win32-x64.zip`) and publishes it to [GitHub Releases](https://github.com/pwrsonunknown/gate-cse-2027-tracker/releases).

---

## Project Structure
- `src/` — React 18 UI, syllabus catalog, heuristics, timers, analytics, and coaching components
- `electron/` — Electron main process, preload IPC bridge, HTTP/SSE LAN sync server, and `coachBridge.cjs`
- `extension/` — Chrome companion extension
- `scripts/` — Windows portable build helper (`package-win.mjs`)
- `.github/workflows/` — GitHub Actions workflow (`build-windows.yml`) to build & release the Windows x64 application

---

## Getting Started (Windows)

### Option 1: Download Prebuilt Windows Portable App
Download `GATE-CSE-2027-Tracker-win32-x64.zip` from the latest [GitHub Release](https://github.com/pwrsonunknown/gate-cse-2027-tracker/releases), extract it, and run `GATE-CSE-2027-Tracker.exe`.

### Option 2: Run or Build from Source
**Prerequisites:** **Node.js** 20+ and **npm** on Windows 10/11

```bash
# Install dependencies
npm install

# Run Electron desktop app + floating widget
npm run app

# Or build portable Windows x64 executable under release-v2.0/
npm run package
```

You can also use [`launch-desktop-app.bat`](launch-desktop-app.bat) on Windows after installing dependencies.

---

## Privacy & Local Data
- Personal study logs, syllabus completion, mock scorecards, uploaded working screenshots, optional Gemini API keys (`coach_api_config.json`), and local PYQ datasets stay inside `%APPDATA%/g4gate-unchained/` (Windows) or browser `localStorage` and are excluded from version control via `.gitignore`.
