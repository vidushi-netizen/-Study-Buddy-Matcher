# Study Buddy — final demo app

A mobile-friendly learning demo built with static HTML, CSS, and JavaScript. Open `index.html` or publish the repository with GitHub Pages.

## Included

- Student profiles with grades 1st–12th and locally saved progress
- Partner compatibility quiz and fictional demo classmates/leaderboard
- Five grade-aware practice levels with ten questions per level
- Study scheduling, browser reminder opt-in, goals, and gentle streak tracking
- School diary, flashcards with spaced-review intervals, and a drawing whiteboard
- Progress and adult/teacher summaries, printable reports, and Excel-compatible CSV downloads
- Local demo chat with report controls, privacy reminders, and a friendly help bot
- Larger text and reading-friendly settings, keyboard focus styling, reduced-motion support, and offline caching
- Decorative login in a separate popup window with a same-origin local demo profile
- A 2.5-second opening animation of a pencil sketching a staircase and a student stepping up

## Privacy and demo limitations

This is a front-end demonstration. Profiles, diary entries, drawings, and progress stay in browser storage on the current device. Login is not authentication; classroom codes do not connect to a real class; demo classmates and leaderboard entries are fictional; chat reporting is not connected to a moderator; and reminders are controlled by browser permission. Do not enter real passwords or sensitive personal information.

## Run locally

Serve the files over localhost to enable service-worker offline caching. For example, run `python -m http.server` from the repository directory and open `http://localhost:8000`.
