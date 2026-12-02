# Will It Ship? — Live Review Readiness Guide (Dec 3)

**Event:** Will It Ship: Learn AR with SPECS Live Review  
**When:** Thursday, December 3 · 12:00 PM – 1:30 PM ET (10:30 PM – 12:00 AM IST)  
**Round 2 Final Deadline:** Monday, December 7 at 5:00 PM ET  
**Disclaimer:** Practice aid. Not a medical device. Take a certified course.

---

## 1. Links to Paste

- **Live Web Showcase (GitHub Pages):** https://jeedimetlacharan704.github.io/BeatCPR/
- **Public Source Repo:** https://github.com/JeedimetlaCharan704/BeatCPR
- **Design Brief:** https://github.com/JeedimetlaCharan704/BeatCPR/blob/main/devpost/01-design-brief.md
- **Lens Studio Preview Test Log:** https://github.com/JeedimetlaCharan704/BeatCPR/blob/main/devpost/02-test-log.md

---

## 2. Discord `#devpost-learn-feedback` Post (Copy & Paste)

> **BeatCPR — Hands-Free AR CPR Cadence Coach for Snap SPECS (Work-in-Progress / Round 2)**
>
> **Links:**  
> Live Showcase + Browser Cadence Demo + Preview 1 Screenshots: https://jeedimetlacharan704.github.io/BeatCPR/  
> GitHub Repo (Lens Studio 5.25.1): https://github.com/JeedimetlaCharan704/BeatCPR
>
> **What it does:**  
> Pinches to place a lightweight horizontal target ring on any flat practice surface (desk, pillow, or manikin), freeing both hands. During practice, a 4-tap rolling tempo engine tracks rhythm around `110 BPM` (`100–120 BPM` on-tempo zone), shifts ring color peripherally (`Green` on-tempo, `Blue` faster, `Amber` slow down, `Red` keep going), plays synthesized WAV metronome clicks, and steps through `30:2` cycles (`30` compressions + `5s` breath countdown arc) before showing a session summary.
>
> **What already works in Lens Studio 5.25.1 Preview 1:**  
> - `0` TypeScript / runtime console errors or warnings  
> - `5/5` Node unit tests passing (`TempoEngine.js` & `StateMachine.js`)  
> - LEAF E2E test (`beatcpr-welcome-to-place`) passing + active SIK `Interactable` pinch verified  
> - Full 3-cycle simulated run verified (`WELCOME -> PLACE -> COMPRESS -> BREATHS -> SUMMARY`)
>
> **2 Questions for Live Review ("Will It Ship?"):**  
> 1. Since we don't have physical SPECS hardware yet, does the world-locked ring contrast (`#00FF7F` / `#00E5FF` / `#FFFFFF`) and 3-line HUD look readable for additive optics, or should we enlarge/brighten the ring?  
> 2. Before Dec 7 submission, is keeping the minimal `Text3D` + procedural ring approach best, or should we add a quick-demo `10`-tap preset alongside the standard `30:2` cycle for judges testing manually?
>
> *Practice aid. Not a medical device. Take a certified course.*

---

## 3. Luma Registration Field

When registering on Luma:
- **"Would you like your project reviewed live?"** → **Yes**
- **Project / Feedback Link:** Paste your Discord message link (right-click your post in `#devpost-learn-feedback` → **Copy Message Link**), or paste `https://jeedimetlacharan704.github.io/BeatCPR/` if pasting directly.

---

## 4. If Picked Live on Zoom (60-Second Flow)

1. **Open `Lens Studio 5.25.1` → `Preview 1`** showing BeatCPR running cleanly.
2. **Pitch in 2 sentences:** *"I built BeatCPR for Snap SPECS because CPR learners shouldn't look away from their hands toward a phone on a table. It's a practice aid — not a medical device — that locks an adaptive 110 BPM ring onto your practice surface."*
3. **Demo live:**
   - Option A (automated): Set `demoMode = true` on `BeatCPRController` in Inspector and reset Preview (`Ctrl+R`) to narrate the `PLACE -> COMPRESS -> BREATHS -> SUMMARY` loop automatically.
   - Option B (manual): Tap once to place the ring, press **`Space`** at steady rhythm (`~2 taps/sec`) to show `ON TEMPO` green lock, pause >2s to show `Keep going`, and press **`E`** to jump to the `SUMMARY` card.
