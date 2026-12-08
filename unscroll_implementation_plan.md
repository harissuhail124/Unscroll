# Unscroll PWA: Implementation Plan, Task List, and File Structure

## 1. Executive Summary & Context

**Unscroll** is a mobile-first, installable Progressive Web App (PWA) designed for university and college students (boys, ages 16–22, Pakistan) struggling with doom-scrolling. Developed as a Design Thinking course project on digital well-being, Unscroll addresses root causes—boredom, stress, loneliness, FOMO, and habitual loop triggers—rather than mere screen-time restriction.

Key requirements addressed:
- **Zero-shame, forgiving design**: No timers counting "wasted hours", no streak resets to zero, no guilt language.
- **Privacy & safety by design**: 100% on-device (localStorage/IndexedDB fallback), no accounts, no server tracking, no external API calls for core features. Help Hub accessible in 1 tap from every view.
- **Strict visual aesthetic**: No AI-generated images, no stock photos, no emojis. Visual identity created with typography, CSS color tokens, and an inline SVG 8-fold Islamic geometric pattern.
- **Respectful faith integration**: Optional "Faith features" toggle (ON by default) seamlessly weaving local Karachi-method prayer times (via `adhan`), a 33-count tasbih, verified Qur'anic ayat and adhkar, and an educational quiz without leaderboards.
- **Strictly verified Islamic content**: Every verse and hadith bundled locally with exact surah/ayah or hadith collection, number, and grade documented in `CONTENT_REVIEW.md`.

---

## 2. Technical Architecture & Decisions

### 2.1 Tech Stack
- **Framework & Bundler**: Vite + React 18+ + TypeScript
- **Styling**: Pure CSS with CSS Custom Properties (`index.css` + modular CSS), fully responsive for mobile viewports (360px & 414px), safe-area insets (`env(safe-area-inset-*)`), high contrast WCAG AA compliance, light and dark themes.
- **PWA Engine**: `vite-plugin-pwa` configuring a Service Worker with `CacheFirst` for static assets and local data, generating a valid Web App Manifest (`display: standalone`, mobile icons, emerald theme colors).
- **Navigation**: Client-side hash routing (`#pause`, `#swap`, `#reflect`, `#reach`, `#settings`) with accessible keyboard and touch navigation.
- **Prayer Times**: `adhan` (v4+) calculating prayer times strictly on-device using the Karachi (University of Islamic Sciences) method with selectable Asr juristic methods (Standard / Hanafi).
- **Icons**: Minimal `lucide-react` icons where strictly necessary; all user-facing labels emphasize clear text. No emojis.
- **Fonts**: Bundled locally via `@fontsource` or static WOFF2 files:
  - English: Clean, modern sans-serif (Inter / Plus Jakarta Sans).
  - Arabic: Noto Naskh Arabic / Amiri with native RTL (`dir="rtl"`) text rendering.
- **Unit Testing**: Vitest for pure logic tests (streaks, quest tracking, check-in aggregation, prayer calculations).

### 2.2 Data Persistence Architecture
All state will be managed via a dedicated `SafeStorage` wrapper (`src/services/storage.ts`) with `try...catch` and an automatic in-memory fallback if `localStorage` is disabled or full.

```typescript
// Core Schema Types
export type Mood = 'Bored' | 'Stressed' | 'Lonely' | 'Missing out' | 'Just habit';

export type CheckInRating = 'Fine' | 'Drained' | 'Sleepy' | 'Worse';

export interface CheckIn {
  id: string;
  timestamp: number; // Date.now()
  rating: CheckInRating;
}

export interface WinItem {
  id: string;
  timestamp: number;
  text: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  durationMinutes: number;
  isFaith?: boolean;
}

export interface UserSettings {
  faithFeatures: boolean;
  theme: 'system' | 'light' | 'dark';
  asrMethod: 'Standard' | 'Hanafi';
  city: string; // e.g., 'Karachi', 'Lahore', 'Islamabad', 'Peshawar', 'Quetta', 'Custom'
  latitude?: number;
  longitude?: number;
  notificationsEnabled: boolean;
  campusCounselorContact: string; // Stored locally, default placeholder
  hasSeenFirstRun: boolean;
}
```

---

## 3. Detailed Milestone & Task List (Build Order)

The implementation strictly follows the 8-stage build sequence prescribed in Section 10:

### Milestone 1: Plan and Project Setup
- [ ] Initialize Vite + React + TypeScript project in the workspace.
- [ ] Configure `vite-plugin-pwa` with service worker, manifest, and icons.
- [ ] Create design tokens in CSS (`colors`, `typography`, `spacing`, `shadows`, `motion-reduced`).
- [ ] Implement dark/light theme switching with CSS variables.
- [ ] Bundle and configure local fonts (Sans-Serif for English, Naskh for Arabic).
- [ ] Build the inline SVG 8-fold Islamic geometric pattern component (`GeometricAccent.tsx`) for subtle backgrounds and dividers.
- [ ] Implement the accessible bottom tab bar (Pause, Swap, Reflect, Reach) with active states and keyboard navigation.
- [ ] **Verification**: Run app, check 360px and 414px mobile viewport, verify font rendering and PWA manifest.

### Milestone 2: Storage Layer, Settings, First-Run Modal & Global Shell
- [ ] Implement `SafeStorage` helper with error handling and memory fallback.
- [ ] Create `SettingsContext` or state hook to manage user preferences (`faithFeatures`, `theme`, `asrMethod`, `city`, `counselorContact`).
- [ ] Build the First-Run Screen modal explaining:
  - What Unscroll is (digital well-being tool for students).
  - That all data stays 100% on their device.
  - The explicit disclaimer: "Unscroll is not a counselor or a medical service."
- [ ] Build the Settings Screen (`#settings`):
  - "Faith features" toggle (ON by default).
  - Theme toggle (System / Light / Dark).
  - Prayer calculation settings (City picker / Geolocation opt-in, Asr method).
  - "Clear my data" button with explicit confirmation modal.
- [ ] Implement persistent 1-tap Help Hub link in the top header across all views.
- [ ] **Verification**: Test localStorage persistence across reloads; test "Clear my data" wiping state cleanly.

### Milestone 3: Pause Tab (Habit Loop Interrupter, Breathing Circle, Tasbih, Wind-Down, Next Prayer)
- [ ] Screen "Before you scroll":
  - Prompt: "What is pulling you to your phone?"
  - Choices: Bored, Stressed, Lonely, Missing out, Just habit.
- [ ] 30-Second Calm Breath experience:
  - Animated CSS-only breathing circle (inhale, hold, exhale prompts) respecting `prefers-reduced-motion`.
- [ ] Faith alternative in Pause:
  - When faith features are ON, offer "Say Bismillah and breathe" or 33-count tasbih (SubhanAllah 33x, Alhamdulillah 33x, Allahu Akbar 33x) with haptic/visual tap counter.
- [ ] Post-Pause Actions:
  - Button "Swap it" -> routes to `#swap` preserving selected mood.
  - Button "I'll scroll anyway" -> displays kind, non-shaming response ("Be kind to yourself. You can return whenever you're ready.").
- [ ] Night Wind-down Checklist:
  - Interactive checkboxes: Phone charging away from bed, Pick one task for tomorrow, One minute of slow breathing.
  - Faith additions (when ON): Evening adhkar and Istighfar.
- [ ] "Next prayer in..." live indicator on Pause screen computed via `adhan`.
- [ ] **Verification**: Test timer and counter persistence, verify CSS animation pauses on reduced motion, test tab jumping to Swap with mood preserved.

### Milestone 4: Swap Tab (Mood Deck and Quests)
- [ ] Build Mood-based Swap Deck:
  - Displays one 5-minute purposeful idea at a time based on active mood.
  - "Another idea" button to cycle through at least 5 ideas per mood (chess puzzle, read 1 page, walk 5 min, stretch, write 3 thoughts, message a friend, ask AI tutor 1 question, etc.).
- [ ] Build Daily Quests:
  - 3 forgiving daily quests: Move 10 minutes, Learn 10 minutes, Talk to one person face to face.
  - Faith additions (when ON): Pray on time, Read a page of Qur'an, Morning or evening adhkar.
  - Checkable state saved per date.
- [ ] Implement Forgiving Streak:
  - Displays "Active days in the last 7: X of 7".
  - Strictly no resets to zero; no guilt language or broken streak warnings.
- [ ] **Verification**: Verify quest completion toggling, 7-day rolling window calculation, and reload persistence.

### Milestone 5: Reflect Tab (Drain Meter, Reminders, Wins / Shukr)
- [ ] Drain Meter:
  - Post-scroll prompt: "How do you feel after this session?"
  - Single-tap ratings: Fine, Drained, Sleepy, Worse.
  - Stores check-in timestamp and rating.
  - 14-Checkin Bar Summary: simple, accessible visual bar representation of the last 14 entries.
- [ ] Reality Check Reminders:
  - Rotating card with at least 8 rotating reminders dismantling social media comparison (e.g., "Posts are highlights, not whole lives.", "Nobody posts their failures or loneliness.", "Your worth is not measured by algorithms.").
- [ ] My Wins list:
  - Private one-line text entry with submission.
  - If faith features are ON: titled "Shukr (gratitude)".
  - Distress phrase safety rule: if user enters distress text, keep UI calm and keep Help Hub link prominent without invasive popups.
- [ ] **Verification**: Add check-ins, verify bar chart updates, verify wins/shukr list operations.

### Milestone 6: Reach Tab (Templates, Challenge, Help Hub)
- [ ] Reach Out Templates:
  - Tap-to-copy SMS/WhatsApp message cards (e.g., "Free for a walk or tea today?", "Hey bro, wanted to catch up in person soon.").
  - Faith additions (when ON): "Salam! Want to pray together?", "Want to study together this week, phones away?".
  - Native clipboard copy with feedback ("Copied to clipboard").
- [ ] Weekly Offline Challenge:
  - Single checkable card updated weekly (e.g., "Have a meal or tea with family or a friend with your phone in your bag.").
- [ ] Help Hub (Mental Health & Campus Counselor):
  - Explicit messaging: encouragement to speak with a trusted friend, family member, or campus counselor when feeling low or unsafe.
  - Stored field: Campus counselor contact / room number with placeholder `[Add campus counselor contact]`.
  - Non-medical disclaimer footer: "Unscroll is not a counselor or a medical service."
- [ ] **Verification**: Test clipboard copying, counselor text persistence, 1-tap access from any screen.

### Milestone 7: Verified Islamic Features (Adhan, Offline Ayat & Adhkar, Quiz, CONTENT_REVIEW.md)
- [ ] Local prayer computation engine using `adhan`:
  - Methods: Karachi (University of Islamic Sciences).
  - Juristic options: Standard (Shafi'i/Maliki/Hanbali) and Hanafi.
  - Pakistan preset coordinates (Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Quetta, Multan, Faisalabad) and optional manual coords / browser geolocation.
- [ ] Gentle local notifications helper (opt-in only via Web Notifications API).
- [ ] Verified Ayat of the Day dataset:
  - Bundled verified JSON with Arabic text, English translation, Surah and Ayah reference.
  - Must include Qur'an 13:28 (Ar-Ra'd: "Verily, in the remembrance of Allah do hearts find rest").
  - At least 20 additional short verified ayat on patience, gratitude, time, and remembrance.
- [ ] Verified Adhkar dataset:
  - Morning, Evening, and Sleep adhkar with Arabic text, transliteration, English translation, and verified Hadith source/number/grade.
- [ ] Standalone Dhikr Counter (Tasbih):
  - 33-count mode (SubhanAllah, Alhamdulillah, Allahu Akbar) and Free counter mode with reset and haptic feedback.
- [ ] Optional 10-Question Islamic Quiz:
  - 10 multiple-choice questions focusing on digital well-being, mindfulness in Deen, patience, and character.
  - Educational explanation on answer selection; strictly no points race, no leaderboard.
- [ ] Generate `CONTENT_REVIEW.md` cataloging every single verse, hadith, and dhikr with source citation and verification notes.
- [ ] **Verification**: Verify prayer time accuracy, Arabic font rendering, RTL alignment, and complete toggle-off behavior when faith features are disabled.

### Milestone 8: Tests, Accessibility, Documentation & Deployment
- [ ] Vitest test suite for data calculations:
  - Streak counting (7-day forgiving window logic).
  - Daily quest completion and date rollover.
  - Drain meter aggregation (last 14 check-ins).
  - Prayer time calculation helper.
- [ ] Accessibility & Responsive Design Audit:
  - Mobile viewports (360px & 414px).
  - Keyboard navigation (Tab order, focus rings).
  - Screen reader attributes (`aria-label`, `aria-live` for counters).
  - High contrast verification (WCAG AA).
- [ ] Documentation deliverables:
  - `README.md` (project overview, build instructions, offline setup, future work note on app blocking).
  - `USER_GUIDE.md` (one-page guide for university students on installation & tab usage).
  - `FEATURE_EVIDENCE.md` (table linking features to root causes and survey findings).
  - `SAFETY_BY_DESIGN.md` (documentation of safety, privacy, non-shaming, and local data principles).
  - `DECISIONS.md` (log of architectural and design decisions).
  - `TESTING.md` (automated test results + manual testing checklist).
- [ ] Production build and deployment setup (Netlify / Vercel / GitHub Pages configuration).

---

## 4. Proposed File and Folder Structure

```
unscroll/
├── .gitignore
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── index.html
├── public/
│   ├── favicon.ico
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon-maskable.png
│   └── fonts/
│       ├── Amiri-Regular.woff2
│       └── Amiri-Bold.woff2
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types/
│   │   ├── index.ts
│   │   ├── prayer.ts
│   │   └── islamic.ts
│   ├── services/
│   │   ├── storage.ts
│   │   ├── prayerTimes.ts
│   │   ├── notifications.ts
│   │   └── streak.ts
│   ├── context/
│   │   ├── SettingsContext.tsx
│   │   └── AppDataContext.tsx
│   ├── data/
│   │   ├── swapIdeas.ts
│   │   ├── realityChecks.ts
│   │   ├── reachTemplates.ts
│   │   ├── offlineChallenges.ts
│   │   ├── ayat.json          <-- Bundled verified verses (incl. 13:28)
│   │   ├── adhkar.json        <-- Bundled verified morning/evening/sleep adhkar
│   │   └── quiz.json          <-- 10 educational MCQs
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Navigation.tsx
│   │   │   ├── GeometricAccent.tsx  <-- Pure inline SVG 8-fold star pattern
│   │   │   ├── FirstRunModal.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Modal.tsx
│   │   ├── pause/
│   │   │   ├── MoodPicker.tsx
│   │   │   ├── BreathingCircle.tsx
│   │   │   ├── TasbihCounter.tsx
│   │   │   ├── WindDownChecklist.tsx
│   │   │   └── NextPrayerBadge.tsx
│   │   ├── swap/
│   │   │   ├── SwapDeck.tsx
│   │   │   ├── DailyQuests.tsx
│   │   │   └── ForgivingStreak.tsx
│   │   ├── reflect/
│   │   │   ├── DrainMeter.tsx
│   │   │   ├── CheckInBarChart.tsx
│   │   │   ├── RealityCheckCard.tsx
│   │   │   └── WinsList.tsx
│   │   ├── reach/
│   │   │   ├── TemplateCards.tsx
│   │   │   ├── OfflineChallengeCard.tsx
│   │   │   └── HelpHubCard.tsx
│   │   ├── faith/
│   │   │   ├── AyahOfTheDay.tsx
│   │   │   ├── AdhkarList.tsx
│   │   │   ├── PrayerTimesCard.tsx
│   │   │   └── DeenQuiz.tsx
│   │   └── settings/
│   │       ├── SettingsView.tsx
│   │       └── HelpHubModal.tsx
│   └── tests/
│       ├── streak.test.ts
│       ├── quests.test.ts
│       ├── checkin.test.ts
│       └── prayerTimes.test.ts
├── DECISIONS.md
├── CONTENT_REVIEW.md
├── USER_GUIDE.md
├── FEATURE_EVIDENCE.md
├── SAFETY_BY_DESIGN.md
├── TESTING.md
└── README.md
```

---

## 5. Architectural & Design Decisions (for DECISIONS.md)

1. **Hash Routing (`#pause`, `#swap`, `#reflect`, `#reach`, `#settings`)**: Ensures zero-configuration hosting on any static host (Netlify, Vercel, GitHub Pages) without needing server rewrite rules, perfectly supporting offline PWA navigation.
2. **Local Storage with Memory Fallback**: Guarantees that users with strict privacy settings or in incognito windows experience no app crashes.
3. **No External Fonts/APIs**: All fonts (including Amiri Arabic) and verified datasets (Ayat, Adhkar) are packaged locally in the application bundle to ensure 100% offline functionality.
4. **Forgiving 7-Day Active Days Counter**: Avoids streak anxiety. Instead of showing "Day 1" if a day is missed, it always shows "X days active in the past 7 days" with encouraging, compassionate text.
5. **No Emojis Policy**: Replaced entirely by clean typography, contextual badges, and minimal Lucide SVG icons with `aria-hidden` attributes.
6. **Karachi Calculation Method as Default**: Aligned with Pakistani university demographic requirements, while allowing custom city coordinate selection.
