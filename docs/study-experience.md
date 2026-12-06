# Kelvin study experience

- `App.jsx` coordinates routes, overlays, and persisted study state.
- `studyNavigation.js` owns the tab list and each compact dock action. `MobileDock.jsx` renders the same routes and manages scroll minimization.
- `syllabus.js` and `refrigerants.js` hold the shared lesson and chart data. `studySelectors.js` derives the Next Lesson, reels, chart filters, and Search results.
- `LessonPlayer.jsx` owns lesson interactions. `lessonProgress.js` distinguishes a completed lesson, an answer that needs practice, and a later successful review.
- `ExamSheet.jsx`, `examBank.js`, and the reference chart are the closed-book practice boundary. Keep game UI and rewards outside that surface.
- `tokens.css`, `typography.css`, and `motion.css` own presentation roles shared across screens.

Run `npm test` for the study and navigation rules and `npm run build` for the PWA. For changes to the learning flow, also smoke-test Chapter 2, pause/resume, the four compact dock slots, Search with the keyboard open, and the 25-question Proctor chart on a narrow screen. Keep existing persisted progress and offline behavior intact.

For the first game prototype, work with one short lesson end to end. Track what the learner can apply in a new example and what they remember later; don't treat a tap, screen view, or time spent as mastery.

## Surface rules

- Keep the plum and burgundy canvas continuous. Lesson copy, illustrations,
  answer choices, charts, and result cards use solid content surfaces.
- Use regular glass for floating navigation and actions (dock, lesson
  continuation, Search field and dismissal). Prefer one material per group.
  Keep keypad and gauge controls within the content surface.
- Keep the sheet body dense enough to read. Let content scroll beneath the
  lesson action, with space at the end and a scroll-edge fade for legibility.
- Reduce Transparency and the contrast theme fall back to solid controls.
  Closed-book Proctor does not share the study action or toolbar styles.
