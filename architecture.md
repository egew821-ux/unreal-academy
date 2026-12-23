# Unreal Academy — Architecture & Design

## Product architecture
- React + TypeScript + Vite frontend.
- Express + tRPC backend is enabled for authenticated, persistent product data.
- Drizzle/MySQL is enabled for users and future learning-domain tables.
- Wouter handles route-level navigation; current milestone keeps the dashboard as the primary shell and uses stateful panels for the core learning flows.
- All routes are listed in `public/manus-routes.json`.
- The dashboard shell is extended by local-first learning centers. The first expansion is `TroubleshootingCenter`, a searchable, category-filtered Unreal Engine error guide that links symptoms to lessons and official Epic documentation without pretending to execute Unreal Engine projects.

## Design direction
Three candidate directions considered:
1. Unreal / Linear learning cockpit — probability 0.07.
2. Neo-brutalist node lab — probability 0.04.
3. Editorial course library — probability 0.06.

Chosen: **Unreal / Linear learning cockpit**.

### Design movement
A dark technical control room: dense enough for a developer, calm enough for a beginner. Information is staged in clear lanes instead of generic centered marketing grids.

### Core principles
1. Progress is always visible and actionable.
2. Technical vocabulary is paired with plain Turkish explanations.
3. Cyan is reserved for momentum, focus and active learning.
4. Surfaces feel engineered: thin borders, quiet depth, crisp type.

### Color philosophy
Near-black graphite creates a focused studio environment. Cyan and electric blue signal active learning rather than decoration; green is reserved for completed work.

### Layout paradigm
Persistent left rail + command bar + asymmetrical content workspace. The dashboard leads with a single learning action, then branches into progress, lessons and projects.

### Signature elements
- Cyan blueprint-grid texture behind the hero card.
- Progress ring and segmented learning bars.
- Monospace micro-labels for engine/version metadata.

### Interaction philosophy
Every control has a clear state and a useful result: continue opens the current lesson, search filters content, filters change the visible library, quiz answers explain themselves, and checklist tasks persist in the current session.

### Animation
160–240ms ease-out transitions, subtle entry fade, progress fill only when state changes. Respect `prefers-reduced-motion`; no decorative infinite animation.

### Typography
Space Grotesk for display and Inter/system stack for UI body. JetBrains Mono/system monospace for Blueprint nodes and metadata.

### Brand essence
Unreal Academy is the Turkish learning cockpit for building real games with Unreal Engine 5 — structured, practical, and honest about the work. Personality: focused, technical, encouraging.

### Brand voice
- Headline: “Bugün oyununun bir parçasını daha inşa et.”
- CTA: “Kaldığın yerden devam et”

### Wordmark & logo
A compact angular “UA” mark: two offset chevrons forming an upward path, paired with the UNREAL ACADEMY wordmark. The interface uses a CSS-safe mark for the prototype; production branding can replace it with an uploaded asset.

### Signature brand color
`#32D6FF` — Blueprint Cyan.

## Expansion milestone: Troubleshooting Center
- Error content remains typed local curriculum data so it works offline and preserves the current single-user/localStorage approach.
- Search and category filtering are client-side; issue detail state is ephemeral and does not overwrite learning progress.
- Each guide separates symptom, likely causes, checks, fix steps, related lesson and Epic source.
- Warning/diagnostic surfaces use amber, while completed/verified states retain the existing green convention.

## Expansion milestone: Blueprint Master Academy
- Blueprint topics are typed local curriculum data with definition, execution model, purpose, related nodes, alternatives, common mistakes and performance notes.
- Each topic exposes Kolay, Orta and İleri application tasks; completion is stored in `unreal-academy-blueprint-academy-v1` and is separate from lesson completion.
- Node and lesson links return the learner to the existing Blueprint Lab and lesson modal instead of duplicating navigation state.

## Expansion milestone: Horror Game Developer
- The horror pathway is a staged local project plan from First Person Controller to packaging; each stage exposes outcome, prerequisites, systems, implementation tasks and a test criterion.
- Stage tasks are persisted in `unreal-academy-horror-program-v1` and remain separate from course lesson completion so doing the project is measurable independently.
- The program intentionally describes implementation and verification work; it does not claim to run or package an Unreal project inside the web app.

## Expansion milestone: Assessment Center
- `AssessmentCenter` is rendered as a separate assessment surface from the existing quick quiz and does not change lesson completion state.
- The current local-only history is persisted under `unreal-academy-assessment-center-v1` with cumulative correct answers, total answers, attempts and unique wrong topics.
- Exam mode uses the full typed question bank; review mode filters questions by previously recorded wrong topics and can be restarted without affecting course progress.
- Each question includes its type, topic, explanation and related lesson callback. The component describes assessment/prototype behavior and does not claim to execute Blueprint graphs or Unreal projects in the browser.

## Expansion milestone: Local Learning Coach
- `LearningCoach` is intentionally a deterministic, local-first tutor prototype rather than a simulated LLM. It reads current lesson progress, study minutes and Assessment Center wrong topics to produce bounded Turkish explanations and recommendations.
- Conversation history is capped and persisted under `unreal-academy-learning-coach-v1`; it remains separate from lesson completion and assessment history.
- The UI labels the feature as device-only and explicitly states that it does not make a real LLM request. The component can later be replaced behind the same interaction boundary with an authenticated Tutor endpoint.

## Expansion milestone: Learning Analytics and JSON Backup
- `LearningAnalytics` derives completion rate, study duration, assessment accuracy, project count, seven-day activity bars, module completion and next-lesson recommendations from the existing local records; it does not generate synthetic activity.
- Analytics remain read-only and do not mutate lesson, timer or assessment storage. The seven-day chart reads `unreal-academy-study-time-v1` and the assessment summary reads `unreal-academy-assessment-center-v1`.
- `BackupCenter` exports every `unreal-academy-` localStorage key into a versioned JSON envelope (`schemaVersion`, product, timestamp and storage map). Import validates product/schema/key prefix, writes only compatible academy keys, then reloads so Home state rehydrates from the restored records.
- Backup files are downloaded and read locally in the browser; no backup data is sent to a server. Import intentionally overwrites matching local keys and communicates this to the learner.

## Expansion milestone: Optimization Center
- `OptimizationCenter` is a local-first performance workflow, not an Unreal runtime profiler. It teaches a repeatable baseline and records completion for eight practical checks: Stat Unit, Unreal Insights, GPU Visualizer, texture/material, geometry, Niagara/audio and packaged-build verification.
- Checklist and measurement notes are persisted under `unreal-academy-optimization-center-v1`, separately from lesson completion and assessment history.
- The UI distinguishes the browser checklist from the actual UE5 work: learners must run the named Unreal tools in their project and enter before/after measurements manually.

## Expansion milestone: Blueprint Node Encyclopedia
- `NodeEncyclopedia` is a typed local reference catalog separate from the compact Blueprint Lab. It currently covers 18 practical nodes across flow control, events, actor, collision, variables, animation, math, input, UI, AI and time.
- Search and category filters are client-side; the selected detail view exposes Turkish meaning, level, input/output pins, usage example, common mistake and related nodes.
- Favorites and viewed-node progress are persisted under `unreal-academy-node-encyclopedia-v1`; this state is reference engagement only and never marks a course lesson complete.

## Expansion milestone: authenticated lesson progress foundation
- `learner_lesson_progress` stores one row per authenticated user and lesson, protected by a composite unique index on `userId` and `lessonId`.
- `learner.getLessonProgress` and `learner.saveLessonProgress` are protected tRPC procedures; unauthenticated visitors keep the existing local-first experience.
- `Home` reads `auth.me`, merges server progress with local progress using the maximum value, and writes only explicit lesson completion actions to the server.
- The database layer returns an empty remote record set when no database is configured, so local development and offline use remain functional. The next persistence milestone can extend the same boundary to study time, quizzes, projects and favorites.

## Expansion milestone: authenticated learner state sync
- `learner_state` stores one JSON payload per authenticated user and allowlisted `stateKey`; its composite unique index makes updates idempotent.
- `learner.getState` and `learner.saveState` expose `quiz`, `projects`, `study`, `notes` and `recent`, leaving room for assessment and favorites without new table shapes.
- `Home` owns quiz, notes and recent lesson state while `StudentTools` remains a reusable local-first UI; explicit changes are persisted to both localStorage and the account.
- Remote state is merged conservatively: valid project entries are unioned and quiz totals/scores use the highest known values. Invalid payloads are ignored rather than replacing local learner data.
- Study time merges total and per-day seconds using maximum values; the timer sync uses a three-second debounce and a browser event to hydrate `StudentTools` without making the timer server-dependent.
- Notes are string-filtered before merge, and recent lesson IDs are deduplicated and capped at eight entries.
