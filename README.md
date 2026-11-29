# Study Buddy — your little learning space

A mobile-friendly, static learning app for students. The first page is the decorative learner setup screen; after saving a nickname, grade, and optional section, use **Proceed to the Study Buddy** to open the app. The local profile is remembered in this browser, so returning learners can proceed without filling it in again. Account can be opened in a separate popup from the app.

## Included

- Local learner profiles, add/select student profiles, grades 1st–12th, and a private learner summary
- Five grade-aware quiz levels with ten questions each and saved results
- Individual learner progress reports, printable summaries, and Excel-compatible all-time/monthly CSV downloads
- Study goals and streaks, scheduling, diary, flashcards with spaced review, and achievement badges
- Drawing whiteboard, demo study-style matching, demo classroom codes, and browser notification permission
- Parent/teacher progress summary, local reportable help-bot chat, and adult-supervision reminder
- Keyboard-accessible controls, visible focus, larger text, reading mode, reduced-motion support, responsive layout, and offline cache
- An animated learning path, with a student stepping up a pencil-sketched staircase

## Firebase setup (optional)

The app works in local demo mode without Firebase. To turn on Firebase **anonymous authentication**, create a Firebase web app, enable **Authentication → Sign-in method → Anonymous**, and replace the four placeholder values in `firebase-config.js` with that app's `apiKey`, `authDomain`, `projectId`, and `appId`. Serve the app over HTTPS or localhost. If Firebase is not configured or unavailable, sign-in falls back to local demo mode. Firebase sign-in does not upload student records: profile details, quiz results, notes, drawings, and CSV reports stay in this browser.

## Privacy and demo limitations

Do not enter passwords, email addresses, phone numbers, or other sensitive contact information. There is intentionally no leaderboard and no display of student contact details. Demo matching uses fictional classmates. Classroom codes are local labels, chat reports are saved locally and are **not sent to a moderator**, and browser reminders depend on notification permission. Use with a trusted adult.

## Run locally

From the repository directory, run `python -m http.server` and visit `http://localhost:8000`. GitHub Pages also serves the static app. Offline caching requires HTTPS or localhost.
