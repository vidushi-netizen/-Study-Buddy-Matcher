const $ = (selector) => document.querySelector(selector);
const STORAGE_KEY = "studyBuddyRebuildV1";
const gradeLabels = ["1st", "2nd", "3rd", ...Array.from({ length: 9 }, (_, i) => `${i + 4}th`)];
const demoStudents = [
  { id: "demo-1", name: "Maya", grade: 6, subject: "Mathematics", time: "Lunch", style: "Talk it through" },
  { id: "demo-2", name: "Leo", grade: 7, subject: "Science", time: "After school", style: "Flashcards" },
  { id: "demo-3", name: "Amara", grade: 6, subject: "English", time: "Before school", style: "Quiet" },
  { id: "demo-4", name: "Eli", grade: 8, subject: "Mathematics", time: "Lunch", style: "Flashcards" },
  { id: "demo-5", name: "Nora", grade: 5, subject: "History", time: "After school", style: "Talk it through" }
];
const questionBank = {
  Mathematics: [
    { q: "What is 8 × 7?", a: ["54", "56", "64"], correct: 1, tip: "8 groups of 7 make 56." },
    { q: "What is half of 18?", a: ["8", "9", "10"], correct: 1, tip: "Split 18 into two equal groups: 9 in each." },
    { q: "Which number is even?", a: ["13", "21", "28"], correct: 2, tip: "28 can be split into two equal groups." }
  ],
  Science: [
    { q: "Which part of a plant takes in water?", a: ["Roots", "Flower", "Leaf"], correct: 0, tip: "Roots take in water from the soil." },
    { q: "What do people need from the air to live?", a: ["Oxygen", "Sand", "Steam"], correct: 0, tip: "Our bodies need oxygen from the air." },
    { q: "Which is a source of light?", a: ["The Sun", "A rock", "A book"], correct: 0, tip: "The Sun gives us light and warmth." }
  ],
  English: [
    { q: "Which word describes something?", a: ["Quickly", "Bright", "Jump"], correct: 1, tip: "Bright is an adjective: it describes a noun." },
    { q: "What is the opposite of 'ancient'?", a: ["Modern", "Old", "Past"], correct: 0, tip: "Modern means from the present or recent times." },
    { q: "Which punctuation ends a question?", a: ["?", ".", ","], correct: 0, tip: "A question mark goes at the end of a question." }
  ],
  History: [
    { q: "What can help us learn about the past?", a: ["Old letters", "A new pencil", "A lunchbox"], correct: 0, tip: "Letters and other sources from the past give historians clues." },
    { q: "A timeline usually shows events in what order?", a: ["Time order", "Color order", "Size order"], correct: 0, tip: "Timelines show when events happened." },
    { q: "Which can be a primary source?", a: ["A diary written at the time", "A recent story", "A later movie"], correct: 0, tip: "A primary source comes from the time being studied." }
  ]
};
const decks = {
  Mathematics: [{ q: "What is 6 × 7?", a: "42" }, { q: "What is 1/2 as a decimal?", a: "0.5" }, { q: "How many sides does a hexagon have?", a: "6" }],
  Science: [{ q: "What gas do plants take in?", a: "Carbon dioxide" }, { q: "What force pulls things toward Earth?", a: "Gravity" }, { q: "What is at the center of our solar system?", a: "The Sun" }],
  English: [{ q: "What is a noun?", a: "A word for a person, place, thing, or idea" }, { q: "What punctuation ends an excited sentence?", a: "An exclamation mark" }, { q: "What is a synonym?", a: "A word with a similar meaning" }],
  History: [{ q: "What does a timeline show?", a: "Events in time order" }, { q: "What is an artifact?", a: "An object made or used by people in the past" }, { q: "What is a primary source?", a: "Evidence from the time being studied" }]
};
let state = loadState();
let quiz = null;
let cardIndex = 0;
let showingAnswer = false;
let swRegistration = null;

function freshState() {
  return { students: [], goals: [], sessions: [], scores: [], reviews: {}, chat: [], completedDays: [], accessibility: { textSize: "normal", dyslexia: false, speech: false, visible: true, supervised: false }, classCode: "", filter: { subject: "all", style: "all", time: "all", grade: "all" } };
}
function loadState() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); return saved && typeof saved === "object" ? { ...freshState(), ...saved, accessibility: { ...freshState().accessibility, ...(saved.accessibility || {}) } } : freshState(); }
  catch { return freshState(); }
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { toast("Storage is unavailable. Some changes may not be saved."); }
}
function toast(message) {
  const node = $("#toast"); node.textContent = message; node.classList.add("show"); clearTimeout(toast.timer); toast.timer = setTimeout(() => node.classList.remove("show"), 2800);
}
function gradeText(n) { return `${gradeLabels[Number(n) - 1] || n} grade`; }
function addGrades(select, all = false) {
  select.replaceChildren(); if (all) select.add(new Option("All grades", "all"));
  gradeLabels.forEach((g, i) => select.add(new Option(`${g} grade`, String(i + 1))));
}
["#gradeFilter", "#quizGrade", "#studentGrade"].forEach((selector) => addGrades($(selector), selector === "#gradeFilter"));
function studentsAll() { return [...demoStudents, ...state.students]; }
function safeText(node, value) { node.textContent = String(value); return node; }
function make(tag, className, text) { const el = document.createElement(tag); if (className) el.className = className; if (text !== undefined) el.textContent = text; return el; }
function getInitials(name) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(); }

function renderBuddies() {
  const host = $("#buddyGrid"); host.replaceChildren();
  if (!state.accessibility.visible) { host.append(make("div", "empty-state", "Your student card is hidden on this device. Turn it back on in Accessibility & privacy to view the demo matches.")); $("#buddyCount").textContent = "Hidden"; return; }
  const grade = $("#gradeFilter").value, subject = $("#subjectFilter").value, time = $("#timeFilter").value, style = $("#styleFilter").value;
  const all = studentsAll().filter((s) => (grade === "all" || String(s.grade) === grade) && (subject === "all" || s.subject === subject) && (time === "all" || s.time === time) && (style === "all" || s.style === style));
  $("#buddyCount").textContent = `${all.length} ${all.length === 1 ? "student" : "students"}`;
  if (!all.length) { host.append(make("div", "empty-state", "No buddies found. Try changing filters or add a student nickname.")); return; }
  all.forEach((student, i) => {
    const card = make("article", `buddy-card ${i === 0 ? "buddy-featured" : ""}`);
    const head = make("div", "buddy-head"), avatar = make("div", "buddy-avatar", getInitials(student.name)); avatar.setAttribute("aria-hidden", "true");
    const person = make("div", "buddy-person"), name = make("h3", "", student.name), gradeLine = make("p", "", gradeText(student.grade)); person.append(name, gradeLine);
    const score = make("span", "match-score", `${matchPercent(student)}% fit`); head.append(avatar, person, score); card.append(head);
    const tags = make("div", "tag-list"); [student.subject, student.time, student.style].forEach((x) => tags.append(make("span", "tag", x))); card.append(tags);
    const actions = make("div", "buddy-actions"); actions.append(make("span", "tiny muted", "Study together"));
    const plan = make("button", "button button-soft", "Plan session"); plan.type = "button"; plan.addEventListener("click", () => { $("#sessionBuddy").value = student.id; $("#sessions").scrollIntoView({ behavior: "smooth" }); });
    const request = make("button", "button button-outline", "♡ Connect"); request.type = "button"; request.addEventListener("click", () => { toast("Demo request saved on this device. Ask a trusted adult before meeting anyone."); });
    actions.append(plan, request); card.append(actions); host.append(card);
  });
}
function matchPercent(student) {
  const my = state.students[0]; if (!my) return 80;
  let score = 55; if (my.subject === student.subject) score += 20; if (my.time === student.time) score += 12; if (my.style === student.style) score += 8; if (Math.abs(my.grade - student.grade) <= 1) score += 5; return Math.min(score, 99);
}
function refreshStudentLists() {
  const lists = ["#sessionBuddy", "#quizStudent"];
  lists.forEach((selector) => { const el = $(selector); const old = el.value; el.replaceChildren(); studentsAll().forEach((s) => el.add(new Option(`${s.name} · ${gradeText(s.grade)}`, s.id))); if ([...el.options].some((o) => o.value === old)) el.value = old; });
}
function renderSessions() {
  const host = $("#sessionList"); host.replaceChildren();
  if (!state.sessions.length) { host.append(make("p", "tiny muted", "Your planned sessions will show up here.")); return; }
  [...state.sessions].sort((a, b) => a.date.localeCompare(b.date)).forEach((session, index) => {
    const row = make("div", "session-item"), info = make("div", ""), title = make("b", "", session.subject), meta = make("small", "", `${session.date} · ${session.time} · with ${session.name}`); info.append(title, meta);
    const remove = make("button", "remove-button", "Remove"); remove.type = "button"; remove.setAttribute("aria-label", `Remove session with ${session.name}`); remove.addEventListener("click", () => { state.sessions.splice(index, 1); saveState(); renderSessions(); }); row.append(info, remove); host.append(row);
  });
}
function renderGoals() {
  const host = $("#goalList"); host.replaceChildren();
  state.goals.forEach((goal) => {
    const li = make("li", `goal-item ${goal.done ? "goal-done" : ""}`), label = document.createElement("label"), check = document.createElement("input"); check.type = "checkbox"; check.checked = goal.done; check.addEventListener("change", () => { goal.done = check.checked; if (goal.done) { goal.doneAt = today(); recordStudyDay(); } saveState(); renderGoals(); renderProgress(); });
    const text = make("span", "", goal.text); label.append(check, text); const del = make("button", "remove-button", "×"); del.type = "button"; del.setAttribute("aria-label", `Delete goal: ${goal.text}`); del.addEventListener("click", () => { state.goals = state.goals.filter((g) => g.id !== goal.id); saveState(); renderGoals(); }); li.append(label, del); host.append(li);
  });
  const dates = new Set(state.completedDays); const count = dates.size; $("#streakCount").textContent = `${count} day${count === 1 ? "" : "s"} logged`;
  $("#streakMessage").textContent = dates.has(today()) ? "You showed up for yourself today. Nice work!" : "A little practice today can start a great habit.";
}
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function recordStudyDay() { if (!state.completedDays.includes(today())) state.completedDays.push(today()); }

function recordScore(subject, score, total) { state.scores.push({ subject, score, total, date: today() }); saveState(); renderProgress(); }
function renderProgress() {
  const filter = $("#reportSubject").value;
  const scores = state.scores.filter((s) => filter === "all" || s.subject === filter);
  const pct = scores.length ? Math.round(scores.reduce((sum, s) => sum + (s.score / s.total) * 100, 0) / scores.length) : 0;
  $("#progressSummary").innerHTML = `<div class="stat-box"><b>${scores.length}</b><span>quizzes tried</span></div><div class="stat-box"><b>${scores.length ? `${pct}%` : "—"}</b><span>average score</span></div><div class="stat-box"><b>${state.completedDays.length}</b><span>study days</span></div>`;
  const barHost = $("#progressBars"); barHost.replaceChildren(); ["Mathematics", "Science", "English", "History"].filter((s) => filter === "all" || s === filter).forEach((subject) => {
    const subset = state.scores.filter((s) => s.subject === subject), average = subset.length ? Math.round(subset.reduce((sum, s) => sum + (s.score / s.total) * 100, 0) / subset.length) : 0;
    const row = make("div", "progress-row"), top = make("div", "progress-top"), label = make("span", "", subject), value = make("b", "", subset.length ? `${average}%` : "Not tried yet"), track = make("div", "progress-track"), fill = make("i"); fill.style.width = `${average}%`; track.append(fill); top.append(label, value); row.append(top, track); barHost.append(row);
  });
  const badges = $("#badgeRow"); badges.replaceChildren(); const earned = [];
  if (state.scores.length) earned.push(["✎", "Quiz explorer"]); if (state.scores.some((s) => s.score === s.total)) earned.push(["★", "Perfect practice"]); if (state.completedDays.length >= 3) earned.push(["✦", "Steady learner"]); if (state.sessions.length) earned.push(["♡", "Study planner"]);
  if (!earned.length) earned.push(["☆", "Your first badge awaits"]);
  earned.forEach(([icon, text]) => { const badge = make("span", "badge", `${icon} ${text}`); badges.append(badge); });
  const summary = $("#guardianSummary"); summary.replaceChildren(make("p", "", `Study days logged: ${state.completedDays.length}`), make("p", "", `Practice quizzes completed: ${state.scores.length}`), make("p", "", `Study sessions planned: ${state.sessions.length}`), make("p", "", `Goals on this device: ${state.goals.length}`));
}

$("#openStudent").addEventListener("click", () => $("#studentDialog").showModal()); $("#openStudent2").addEventListener("click", () => $("#studentDialog").showModal()); $("#closeStudent").addEventListener("click", () => $("#studentDialog").close());
$("#studentForm").addEventListener("submit", (event) => { event.preventDefault(); const name = $("#studentName").value.trim(); if (!name) return; state.students.push({ id: `local-${Date.now()}`, name, grade: Number($("#studentGrade").value), subject: $("#studentSubject").value, time: $("#studentTime").value, style: $("#studentStyle").value }); saveState(); event.currentTarget.reset(); $("#studentDialog").close(); refreshStudentLists(); renderBuddies(); toast("Student nickname added on this device."); });
["#gradeFilter", "#subjectFilter", "#timeFilter", "#styleFilter"].forEach((s) => $(s).addEventListener("change", renderBuddies));

$("#sessionDate").min = today();
$("#sessionForm").addEventListener("submit", (event) => { event.preventDefault(); const student = studentsAll().find((s) => s.id === $("#sessionBuddy").value); if (!student) { toast("Add a student before planning a session."); return; } state.sessions.push({ id: `session-${Date.now()}`, name: student.name, date: $("#sessionDate").value, time: $("#sessionTime").value, subject: $("#sessionSubject").value }); saveState(); renderSessions(); event.currentTarget.reset(); $("#sessionDate").min = today(); toast("Study session saved on this device. Plan meetups with a trusted adult."); });
$("#goalForm").addEventListener("submit", (event) => { event.preventDefault(); const text = $("#goalInput").value.trim(); if (!text) return; state.goals.push({ id: `goal-${Date.now()}`, text, done: false }); saveState(); event.currentTarget.reset(); renderGoals(); });
$("#completeDay").addEventListener("click", () => { recordStudyDay(); saveState(); renderGoals(); renderProgress(); toast("Study day logged. Great job showing up!"); });

$("#partnerQuiz").addEventListener("submit", (event) => { event.preventDefault(); const student = state.students.find((s) => s.id === $("#quizStudent").value); if (!student) { toast("Add your own student nickname first to take the partner quiz."); return; } student.subject = $("#partnerSubject").value; student.style = $("#partnerStyle").value; student.time = $("#partnerTime").value; saveState(); $("#subjectFilter").value = student.subject; $("#styleFilter").value = student.style; $("#timeFilter").value = student.time; $("#gradeFilter").value = "all"; renderBuddies(); $("#buddies").scrollIntoView({ behavior: "smooth" }); toast("Preferences saved. Your closest demo matches are shown first."); });

$("#quizSetup").addEventListener("submit", (event) => { event.preventDefault(); quiz = { subject: $("#quizSubject").value, grade: $("#quizGrade").value, questions: questionBank[$("#quizSubject").value], index: 0, score: 0 }; renderQuestion(); });
function renderQuestion() {
  const host = $("#quizArea"); host.replaceChildren(); if (!quiz) return;
  if (quiz.index >= quiz.questions.length) { host.append(make("p", "eyebrow", "QUIZ COMPLETE"), make("h3", "", `You got ${quiz.score} out of ${quiz.questions.length}!`), make("p", "muted", quiz.score === quiz.questions.length ? "Fantastic effort!" : "Nice try—practice helps you grow.")); recordScore(quiz.subject, quiz.score, quiz.questions.length); recordStudyDay(); saveState(); renderGoals(); const again = make("button", "button button-outline", "Try again"); again.type = "button"; again.addEventListener("click", () => { quiz.index = 0; quiz.score = 0; renderQuestion(); }); host.append(again); return; }
  const q = quiz.questions[quiz.index]; host.append(make("p", "eyebrow", `${quiz.subject} · ${gradeText(quiz.grade)} · ${quiz.index + 1} of ${quiz.questions.length}`), make("h3", "", q.q));
  const choices = make("div", "answer-grid"); q.a.forEach((answer, i) => { const btn = make("button", "answer-button", answer); btn.type = "button"; btn.addEventListener("click", () => { if (choices.dataset.answered) return; choices.dataset.answered = "true"; const correct = i === q.correct; if (correct) quiz.score++; btn.classList.add(correct ? "correct" : "incorrect"); choices.append(make("p", "answer-tip", `${correct ? "That's right! " : "Good try! "}${q.tip}`)); const next = make("button", "button button-dark", quiz.index === quiz.questions.length - 1 ? "See my score" : "Next question →"); next.type = "button"; next.addEventListener("click", () => { quiz.index++; renderQuestion(); }); choices.append(next); }); choices.append(btn); }); host.append(choices);
}

function renderFlashcard() {
  const subject = $("#deckSelect").value, deck = decks[subject], card = deck[cardIndex % deck.length];
  $("#flashLabel").textContent = `${showingAnswer ? "ANSWER" : "QUESTION"} · ${cardIndex + 1} / ${deck.length}`;
  $("#flashText").textContent = showingAnswer ? card.a : card.q;
  $("#flashcard").classList.toggle("answer-side", showingAnswer);
  const reviews = state.reviews[subject] || {}; $("#flashProgress").textContent = `${reviews[String(cardIndex)] ? "Reviewed today · " : "Due now · "} Spaced review saves your confidence on this device.`;
}
function flipCard() { showingAnswer = !showingAnswer; renderFlashcard(); }
$("#flashcard").addEventListener("click", flipCard); $("#flashcard").addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flipCard(); } });
$("#deckSelect").addEventListener("change", () => { cardIndex = 0; showingAnswer = false; renderFlashcard(); });
$("#prevCard").addEventListener("click", () => { const n = decks[$("#deckSelect").value].length; cardIndex = (cardIndex - 1 + n) % n; showingAnswer = false; renderFlashcard(); });
function advanceCard(interval) { const subject = $("#deckSelect").value; state.reviews[subject] ||= {}; state.reviews[subject][String(cardIndex)] = { due: Date.now() + interval, confidence: interval > 86400000 ? "known" : "again" }; saveState(); cardIndex = (cardIndex + 1) % decks[subject].length; showingAnswer = false; renderFlashcard(); }
$("#reviewCard").addEventListener("click", () => advanceCard(60000)); $("#knowCard").addEventListener("click", () => advanceCard(86400000));

const blockedTerms = /\b(address|phone number|password|email|instagram|snapchat|whatsapp|meet me alone|send a photo)\b/i;
const meanTerms = /\b(stupid|idiot|loser|hate you|shut up)\b/i;
function renderChat() {
  const host = $("#chatMessages"); host.replaceChildren(); const visible = state.chat.filter((m) => !m.reported).slice(-20);
  if (!visible.length) host.append(make("p", "tiny muted", "No messages yet. Share a kind study tip to get started."));
  visible.forEach((message) => { const row = make("div", "chat-message"), body = make("p", "chat-bubble", message.text), report = make("button", "report-button", "Report"); report.type = "button"; report.setAttribute("aria-label", "Report and hide this message"); report.addEventListener("click", () => { message.reported = true; saveState(); renderChat(); toast("Message hidden on this device. Please tell a trusted adult if you feel unsafe."); }); row.append(body, report); host.append(row); });
}
$("#chatForm").addEventListener("submit", (event) => { event.preventDefault(); const input = $("#chatInput"), text = input.value.trim(); if (!text) return; if (blockedTerms.test(text)) { toast("Please don't share contact or private details. Message not posted."); return; } if (meanTerms.test(text)) { toast("Let's keep the study room kind. Message not posted."); return; } state.chat.push({ id: `msg-${Date.now()}`, text, reported: false, created: Date.now() }); saveState(); input.value = ""; renderChat(); });

function applyAccessibility() {
  document.body.dataset.textSize = state.accessibility.textSize; document.body.classList.toggle("dyslexia", state.accessibility.dyslexia);
  $("#textSize").value = state.accessibility.textSize; $("#dyslexiaToggle").checked = state.accessibility.dyslexia; $("#speechToggle").checked = state.accessibility.speech; $("#visibilityToggle").checked = state.accessibility.visible; $("#supervisedToggle").checked = state.accessibility.supervised;
}
$("#textSize").addEventListener("change", (e) => { state.accessibility.textSize = e.target.value; saveState(); applyAccessibility(); });
$("#dyslexiaToggle").addEventListener("change", (e) => { state.accessibility.dyslexia = e.target.checked; saveState(); applyAccessibility(); });
$("#speechToggle").addEventListener("change", (e) => { state.accessibility.speech = e.target.checked; saveState(); if (e.target.checked && !("speechSynthesis" in window)) toast("Text-to-speech isn't available in this browser."); else if (e.target.checked) { const msg = new SpeechSynthesisUtterance("Text to speech is on. Select text and use your browser's speak feature, or press the speak shortcut."); speechSynthesis.speak(msg); } });
$("#visibilityToggle").addEventListener("change", (e) => { state.accessibility.visible = e.target.checked; saveState(); renderBuddies(); });
$("#supervisedToggle").addEventListener("change", (e) => { state.accessibility.supervised = e.target.checked; saveState(); document.body.classList.toggle("supervised", e.target.checked); toast(e.target.checked ? "Demo supervised mode is on. This is not a real parental control." : "Demo supervised mode is off."); });
$("#classForm").addEventListener("submit", (event) => { event.preventDefault(); state.classCode = $("#classCode").value.trim().slice(0, 20); saveState(); $("#classStatus").textContent = state.classCode ? "Demo code saved on this device only—not verified." : "No code saved."; });

$("#exportData").addEventListener("click", () => { const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }), url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = "study-buddy-my-data.json"; a.click(); URL.revokeObjectURL(url); toast("Your local demo data was downloaded."); });
$("#clearData").addEventListener("click", () => { if (!window.confirm("Clear all Study Buddy data saved in this browser? This cannot be undone.")) return; state = freshState(); saveState(); initialize(); toast("This device's app data was cleared."); });
$("#reportSubject").addEventListener("change", renderProgress);

$("#notificationButton").addEventListener("click", async () => { if (!("Notification" in window)) { toast("Browser notifications are not supported here."); return; } try { const permission = await Notification.requestPermission(); if (permission === "granted") { toast("Reminders allowed. Add a study session to see in-app reminders."); if (swRegistration) swRegistration.showNotification("Study Buddy", { body: "Your study space is ready when you are!", icon: "icon.svg" }); } else toast("Notifications were not enabled. You can change this in browser settings."); } catch { toast("Could not enable notifications in this browser."); } });
function updateNetwork() { const online = navigator.onLine; $("#networkStatus").textContent = online ? "● Online" : "● Offline mode"; $("#networkStatus").classList.toggle("is-offline", !online); }
window.addEventListener("online", updateNetwork); window.addEventListener("offline", updateNetwork);
function initialize() {
  refreshStudentLists(); renderBuddies(); renderSessions(); renderGoals(); renderProgress(); renderChat(); renderFlashcard(); applyAccessibility();
  $("#classCode").value = state.classCode || ""; $("#classStatus").textContent = state.classCode ? "Demo code saved on this device only—not verified." : ""; updateNetwork();
}
initialize();
window.addEventListener("load", () => setTimeout(() => $("#splash").classList.add("splash-done"), 1550));
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").then((registration) => { swRegistration = registration; }).catch(() => { $("#installStatus").textContent = "Offline mode unavailable"; });
