# 🌐 GATE CSE 2027 Brave / Chromium Extension

Tracks your browser screentime and automatically detects when you watch GATE CSE lectures on YouTube, syncing them with your offline Desktop App to remind you to take tests on **ExamGoal** or **Made Easy OTS**.

---

## ⚡ 1-Minute Setup in Brave / Chrome / Edge

1. Open your browser (Brave, Chrome, or any Chromium browser).
2. In the URL bar, go to:
   - In Brave: `brave://extensions`
   - In Chrome: `chrome://extensions`
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** in the top left.
5. Select this folder:
   ```
   <repo-root>/extension
   ```
6. Done! The **G4 GATE Tracker** extension is now active.

---

## 🎯 What it Does

1. **Daily Screentime Tracking**:
   - Tracks time spent on active tabs.
   - Categorizes study sites (e.g. `room.examgoal.com`, `onlinetestseriesmadeeasy.in`, `geeksforgeeks.org`, `nptel.ac.in`) vs YouTube vs other sites.
   - Click the extension icon to view today's screentime breakdown.

2. **Automated YouTube GATE Lecture Detection**:
   - When you watch a lecture on YouTube (from channels like *Gate Smashers*, *Amit Khurana*, *GO Classes*, *Knowledge Gate*, *Neso Academy*, *Ravindrababu Ravula*, etc.), it detects the GATE subject and chapter.
   - Once you watch for at least 1-2 minutes, it syncs with your desktop app.
   - When you open the desktop app, you will see a prompt:
     > *"You recently watched [Topic Name] on YouTube. Cement your understanding with an ExamGoal PYQ test!"*
   - Gives you a 1-click button to launch an ExamGoal PYQ test or mark the topic completed in your syllabus matrix!
