# Unreal Academy — Requirements

## Product
Türkçe konuşan başlangıç, orta ve ileri seviye kullanıcıların Unreal Engine 5 ile oyun geliştirmeyi öğrenebileceği gerçek bir eğitim platformu.

## Current milestone
- Dark responsive dashboard shell.
- Persistent navigation areas: Genel Bakış, Eğitimler, Blueprint Lab, Projeler, Sözlük.
- Continue-learning interaction.
- Module progress and lesson list.
- Blueprint node search and category filtering.
- Node detail panel.
- Quiz interaction with feedback.
- Project checklist interaction.
- Global search across lessons, nodes and projects.
- Beginner-level test entry point.
- Accessibility baseline: semantic landmarks, labels, focus-visible states, skip link, reduced-motion support, contrast-aware palette, touch-sized controls.
- Performance baseline: no image dependency above the fold, system font fallbacks, deferred/limited motion, small client surface.
- Troubleshooting Center: searchable and category-filtered Unreal Engine error guides with symptoms, likely causes, checks, step-by-step fixes, related lessons and official Epic documentation links.
- Blueprint Master Academy: typed Blueprint topic guides with node relationships, common mistakes, alternatives, performance notes and persistent Kolay/Orta/İleri application tasks.
- Horror Game Developer: a persistent staged project path covering controller, blockout, doors/keys, flashlight, documents/inventory, atmosphere, horror triggers, AI and save/packaging with test criteria.
- Advanced Assessment Center: a separate 8-question assessment flow covering node identification, error detection, scenarios, Blueprint flow, true/false and application reasoning; it records session scores, accuracy, wrong topics and review recommendations in localStorage.
- Local Learning Coach: a Turkish, device-only tutor prototype that uses lesson progress, study time and assessment wrong-topic records to provide deterministic explanations and study recommendations without pretending to call a real LLM.
- Learning Analytics: real device-local metrics for lesson completion, study duration, assessment accuracy, project count, seven-day activity, module progress and next-step recommendation.
- JSON Backup Center: versioned export/import for all `unreal-academy-` localStorage records, with schema validation, private device-only messaging and backward-compatible key preservation.
- Optimization Center: a local persistent performance workflow covering baseline testing, Stat Unit, Unreal Insights, GPU Visualizer, textures/materials, geometry, Niagara/audio and packaged-build verification.
- Blueprint Node Encyclopedia: searchable and category-filtered reference content with Turkish explanations, pin contracts, usage examples, common mistakes, related nodes, favorites and local viewed progress.

## Future product requirements
- User authentication using platform OAuth/session support.
- Persistent progress, quiz results, assignments, favorites and recent lessons in managed database.
- Admin panel for modules, lessons, quizzes, assignments and Blueprint node content.
- Deep curriculum across the 16 requested Unreal Engine modules.
- Expansion roadmap includes Blueprint Master Lab, Horror Game Developer, Troubleshooting Center, advanced assessment, learning analytics, student tools and AI Tutor architecture.
- Production content authoring and media storage.

## Current milestone: authenticated lesson progress foundation
- The existing platform session is read through `auth.me` without forcing anonymous learners into a login flow.
- Authenticated learners can read their server-backed lesson completion records through `learner.getLessonProgress`.
- Explicit `Dersi tamamla` actions persist lesson progress through `learner.saveLessonProgress`; opening a lesson never changes completion.
- LocalStorage remains the offline-first fallback, and existing local progress is merged using the highest recorded percentage when an account becomes available.

## Current milestone: authenticated learner state sync
- Quiz scores and completed project markers are stored through the protected `learner.getState` and `learner.saveState` procedures.
- Only allowlisted state keys are accepted, and malformed remote JSON never replaces a valid local record.
- Local quiz/project state is still written immediately to the device, then merged into the account when authenticated.
- Study timer records now use the same `study` state key; local timer updates remain immediate while account writes are debounced to avoid a request every second.
- Lesson notes use the `notes` state key and recent lesson IDs use the `recent` state key; both preserve local writes and merge when an account is available.

## Product constraints
- Do not present fake progress as production user data; current UI uses clearly labeled demo learner state until authenticated persistence is connected.
- Do not use placeholder or repeated course content as finished curriculum.
- Technical terms show Turkish explanation and original English term.
- Responsive at mobile, tablet and desktop widths.
