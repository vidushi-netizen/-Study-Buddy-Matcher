const defaultStudents = [
  { id: "demo-maya", name: "Maya", grade: 11, subject: "Mathematics", time: "Lunch", style: "Collaborative" },
  { id: "demo-leo", name: "Leo", grade: 10, subject: "Science", time: "After school", style: "Active recall" },
  { id: "demo-amara", name: "Amara", grade: 11, subject: "English", time: "Before school", style: "Quiet" },
  { id: "demo-eli", name: "Eli", grade: 12, subject: "Computer Science", time: "After school", style: "Collaborative" },
  { id: "demo-nora", name: "Nora", grade: 10, subject: "History", time: "Lunch", style: "Active recall" }
];
const gradeNames = ["1st", "2nd", "3rd", ...Array.from({ length: 9 }, (_, i) => `${i + 4}th`)];
const subjects = ["Mathematics", "Science", "English", "History"];
let students = loadStudents();
const requested = new Set();
const matchGrid = document.getElementById("matchGrid");
const toast = document.getElementById("toast");
const studentDialog = document.getElementById("studentDialog");

function loadStudents() {
  try {
    const saved = JSON.parse(localStorage.getItem("studyBuddyStudents") || "null");
    return Array.isArray(saved) ? [...defaultStudents, ...saved.filter((student) => student && student.id && student.name)] : [...defaultStudents];
  } catch { return [...defaultStudents]; }
}
function saveStudents() {
  try { localStorage.setItem("studyBuddyStudents", JSON.stringify(students.filter((student) => !String(student.id).startsWith("demo-")))); }
  catch { showToast("Could not save on this device. You can still use the app."); }
}
function gradeLabel(grade) { return `${gradeNames[grade - 1]} grade`; }
function initials(name) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(); }
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function fillGradeOptions(select, includeAll = false) {
  select.replaceChildren();
  if (includeAll) select.add(new Option("All grades", "All"));
  gradeNames.forEach((name, index) => select.add(new Option(`${name} grade`, String(index + 1))));
}

const gradeFilter = document.getElementById("gradeFilter");
const subjectFilter = document.getElementById("subjectFilter");
const timeFilter = document.getElementById("timeFilter");
const styleFilter = document.getElementById("styleFilter");
fillGradeOptions(gradeFilter, true);
fillGradeOptions(document.getElementById("studentGrade"));
fillGradeOptions(document.getElementById("practiceGrade"));

function compatibility(student, other) {
  let score = 45;
  if (student.subject === other.subject) score += 25;
  if (student.time === other.time) score += 15;
  if (student.style === other.style) score += 10;
  if (Math.abs(student.grade - other.grade) <= 1) score += 5;
  return Math.min(score, 100);
}
function renderMatches() {
  const grade = gradeFilter.value;
  const visible = students.filter((person) =>
    (grade === "All" || String(person.grade) === grade) &&
    (subjectFilter.value === "All" || person.subject === subjectFilter.value) &&
    (timeFilter.value === "All" || person.time === timeFilter.value) &&
    (styleFilter.value === "All" || person.style === styleFilter.value)
  );
  document.getElementById("matchCount").textContent = `${visible.length} ${visible.length === 1 ? "student" : "students"}`;
  if (!visible.length) {
    matchGrid.innerHTML = '<div class="empty"><h3>No students found</h3><p>Try another filter or add a student.</p></div>';
    return;
  }
  matchGrid.replaceChildren();
  visible.forEach((person, index) => {
    const card = document.createElement("article");
    card.className = `match-card ${index === 0 ? "featured" : ""}`;
    const top = document.createElement("div");
    const header = document.createElement("div"); header.className = "card-top";
    const identity = document.createElement("div"); identity.className = "person";
    const face = document.createElement("div"); face.className = "person-avatar"; face.textContent = initials(person.name); face.setAttribute("aria-hidden", "true");
    const details = document.createElement("div");
    const name = document.createElement("h3"); name.textContent = person.name;
    const gradeText = document.createElement("p"); gradeText.textContent = gradeLabel(person.grade);
    details.append(name, gradeText); identity.append(face, details);
    const score = document.createElement("span"); score.className = "score"; score.textContent = `${compatibility(person, visible[0] === person ? (students.find((s) => s.id !== person.id) || person) : visible[0])}% match`;
    header.append(identity, score);
    const tags = document.createElement("div"); tags.className = "tags";
    [person.subject, person.time, person.style].forEach((value) => { const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = value; tags.append(tag); });
    top.append(header, tags);
    const bottom = document.createElement("div"); bottom.className = "card-bottom";
    const caption = document.createElement("p"); caption.textContent = "Ready to study together";
    const connect = document.createElement("button"); connect.type = "button"; connect.className = `connect ${requested.has(person.id) ? "sent" : ""}`; connect.textContent = requested.has(person.id) ? "✓" : "＋"; connect.setAttribute("aria-label", `${requested.has(person.id) ? "Cancel" : "Send a demo study request to"} ${person.name}`);
    connect.addEventListener("click", () => { if (requested.has(person.id)) { requested.delete(person.id); showToast("Demo request removed"); } else { requested.add(person.id); showToast("Demo study request sent!"); } renderMatches(); });
    bottom.append(caption, connect); card.append(top, bottom); matchGrid.append(card);
  });
}
[gradeFilter, subjectFilter, timeFilter, styleFilter].forEach((filter) => filter.addEventListener("change", renderMatches));

function openStudentDialog() { studentDialog.showModal(); }
document.getElementById("profileButton").addEventListener("click", openStudentDialog);
document.getElementById("addStudentButton").addEventListener("click", openStudentDialog);
document.getElementById("addStudentTop").addEventListener("click", openStudentDialog);
document.getElementById("closeStudent").addEventListener("click", () => studentDialog.close());
document.getElementById("studentForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  if (!name) return;
  students.push({ id: `student-${Date.now()}`, name, grade: Number(document.getElementById("studentGrade").value), subject: document.getElementById("studentSubject").value, style: document.getElementById("studentStyle").value, time: document.getElementById("studentTime").value });
  saveStudents(); refreshStudentChoices(); renderMatches(); event.currentTarget.reset(); studentDialog.close(); showToast("Student added on this device!");
});
function refreshStudentChoices() {
  const select = document.getElementById("quizStudent"); select.replaceChildren();
  students.forEach((student) => select.add(new Option(`${student.name} — ${gradeLabel(student.grade)}`, student.id)));
}
refreshStudentChoices();

document.getElementById("partnerQuizForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const student = students.find((item) => item.id === document.getElementById("quizStudent").value);
  if (!student) { showToast("Add a student first to take the partner quiz."); return; }
  student.style = document.getElementById("quizStyle").value;
  student.time = document.getElementById("quizTime").value;
  student.subject = document.getElementById("quizSubject").value;
  saveStudents();
  gradeFilter.value = "All"; subjectFilter.value = student.subject; timeFilter.value = student.time; styleFilter.value = student.style;
  renderMatches(); document.getElementById("matches").scrollIntoView({ behavior: "smooth" }); showToast("Quiz complete! Your best-fit buddies are highlighted.");
});

const questionBank = {
  Mathematics: [
    { q: "What is 7 × 6?", answers: ["36", "42", "48"], correct: 1, tip: "7 groups of 6 make 42." },
    { q: "Which number is even?", answers: ["13", "21", "28"], correct: 2, tip: "Even numbers divide into two equal groups. 28 is even." },
    { q: "What is 15 + 9?", answers: ["24", "23", "25"], correct: 0, tip: "Count on 9 from 15 to get 24." }
  ],
  Science: [
    { q: "Which part of a plant takes in water?", answers: ["Roots", "Flower", "Leaf"], correct: 0, tip: "Roots take in water from the soil." },
    { q: "What do people breathe in to live?", answers: ["Oxygen", "Sand", "Steam"], correct: 0, tip: "Our bodies need oxygen from the air." },
    { q: "Which is a source of light?", answers: ["The Sun", "A rock", "A book"], correct: 0, tip: "The Sun gives us light and warmth." }
  ],
  English: [
    { q: "Which word is a describing word (adjective)?", answers: ["Quickly", "Bright", "Jump"], correct: 1, tip: "Bright describes a person, place, or thing." },
    { q: "What is the opposite of 'ancient'?", answers: ["Modern", "Old", "Past"], correct: 0, tip: "Modern means from the present or recent times." },
    { q: "Which punctuation ends a question?", answers: ["?", ".", ","], correct: 0, tip: "A question mark goes at the end of a question." }
  ],
  History: [
    { q: "What can help us learn about the past?", answers: ["Old letters", "A new pencil", "A lunchbox"], correct: 0, tip: "Letters and other sources from the past give historians clues." },
    { q: "A timeline usually shows events in what order?", answers: ["Time order", "Alphabetical order", "Color order"], correct: 0, tip: "Timelines show when events happened." },
    { q: "Which is a primary source?", answers: ["A diary written at the time", "A recent story about it", "A movie made later"], correct: 0, tip: "A primary source was made by someone who experienced the event or time." }
  ]
};
let quizQuestions = []; let quizIndex = 0; let quizScore = 0;
document.getElementById("practiceForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const subject = document.getElementById("practiceSubject").value;
  const grade = Number(document.getElementById("practiceGrade").value);
  quizQuestions = questionBank[subject]; quizIndex = 0; quizScore = 0;
  const box = document.getElementById("quizBox"); box.hidden = false;
  box.dataset.grade = String(grade); box.dataset.subject = subject; renderQuestion(); box.scrollIntoView({ behavior: "smooth", block: "center" });
});
function renderQuestion() {
  const box = document.getElementById("quizBox");
  if (quizIndex >= quizQuestions.length) {
    box.innerHTML = `<p class="eyebrow">Quiz complete</p><h3>You got ${quizScore} out of ${quizQuestions.length}!</h3><p>${quizScore === quizQuestions.length ? "Fantastic work!" : "Nice effort—practice helps you grow."}</p><button class="secondary" id="retryQuiz" type="button">Try again</button>`;
    document.getElementById("retryQuiz").addEventListener("click", () => { quizIndex = 0; quizScore = 0; renderQuestion(); }); return;
  }
  const question = quizQuestions[quizIndex];
  box.replaceChildren();
  const label = document.createElement("p"); label.className = "eyebrow"; label.textContent = `${box.dataset.subject} · ${gradeLabel(Number(box.dataset.grade))} · Question ${quizIndex + 1} of ${quizQuestions.length}`;
  const title = document.createElement("h3"); title.textContent = question.q;
  const choices = document.createElement("div"); choices.className = "answer-list";
  question.answers.forEach((answer, index) => { const button = document.createElement("button"); button.type = "button"; button.className = "answer-button"; button.textContent = answer; button.addEventListener("click", () => { const correct = index === question.correct; if (correct) quizScore++; button.classList.add(correct ? "correct" : "incorrect"); const feedback = document.createElement("p"); feedback.className = "answer-feedback"; feedback.textContent = `${correct ? "That's right! " : "Good try! "}${question.tip}`; choices.replaceChildren(feedback); const next = document.createElement("button"); next.type = "button"; next.className = "primary"; next.textContent = quizIndex === quizQuestions.length - 1 ? "See my score" : "Next question"; next.addEventListener("click", () => { quizIndex++; renderQuestion(); }); choices.append(next); }); choices.append(button); });
  box.append(label, title, choices);
}

function helperReply(message) {
  const text = message.toLowerCase();
  if (/address|phone|password|school name|full name|where.*live/.test(text)) return "Please keep private details private—don’t share your address, phone number, password, full name, or school. I can still help with a study question!";
  if (/sad|scared|unsafe|hurt|bully|worried|upset/.test(text)) return "I’m sorry you’re dealing with that. Please talk to a trusted grown-up, like a parent, teacher, or school counselor. If someone is in immediate danger, get an adult right now.";
  if (/focus|distract/.test(text)) return "Try this: choose one small task, put away distractions for 10 minutes, then take a short stretch break. You can do it!";
  if (/test|exam|study|revise|remember/.test(text)) return "Try short study rounds: read a little, close your book, and say or write what you remember. Take a small break between rounds, and ask a teacher or grown-up if you need help.";
  if (/stuck|hard|don't know|dont know|confus/.test(text)) return "It’s okay to feel stuck. Read the question once more, circle the part you understand, and try one small step. You can also ask a teacher, family member, or study buddy.";
  if (/break|tired/.test(text)) return "A short break can help! Stand up, stretch, drink some water, and come back when you’re ready.";
  return "I can offer study tips, focus ideas, and help planning a break. Try asking ‘How can I focus?’ or ‘How should I study for a test?’ For a tricky lesson, ask a teacher or trusted grown-up too.";
}
function addChatMessage(text, kind) { const message = document.createElement("p"); message.className = `${kind}-message`; message.textContent = text; document.getElementById("chatMessages").append(message); message.scrollIntoView({ block: "nearest" }); }
document.getElementById("chatForm").addEventListener("submit", (event) => { event.preventDefault(); const input = document.getElementById("chatInput"); const text = input.value.trim(); if (!text) return; addChatMessage(text, "user"); addChatMessage(helperReply(text), "bot"); input.value = ""; });
document.querySelectorAll(".quick-prompts button").forEach((button) => button.addEventListener("click", () => { const prompt = button.dataset.prompt; addChatMessage(prompt, "user"); addChatMessage(helperReply(prompt), "bot"); }));

renderMatches();
window.addEventListener("load", () => { window.setTimeout(() => document.getElementById("welcomeScreen").classList.add("welcome-hidden"), 1000); });
