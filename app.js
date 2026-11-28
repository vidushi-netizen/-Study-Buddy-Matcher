const matches = [
  { name: "Maya Chen", grade: "Grade 11", subject: "Mathematics", time: "Lunch", style: "Collaborative", score: 96, initials: "MC" },
  { name: "Leo Martinez", grade: "Grade 10", subject: "Science", time: "After school", style: "Active recall", score: 91, initials: "LM" },
  { name: "Amara Singh", grade: "Grade 11", subject: "English", time: "Before school", style: "Quiet", score: 88, initials: "AS" },
  { name: "Eli Williams", grade: "Grade 12", subject: "Computer Science", time: "After school", style: "Collaborative", score: 86, initials: "EW" },
  { name: "Nora Brooks", grade: "Grade 10", subject: "History", time: "Lunch", style: "Active recall", score: 82, initials: "NB" }
];

const matchGrid = document.getElementById("matchGrid");
const matchCount = document.getElementById("matchCount");
const subjectFilter = document.getElementById("subjectFilter");
const timeFilter = document.getElementById("timeFilter");
const styleFilter = document.getElementById("styleFilter");
const dialog = document.getElementById("profileDialog");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function renderMatches() {
  const subject = subjectFilter.value;
  const time = timeFilter.value;
  const style = styleFilter.value;

  const visible = matches.filter((person) =>
    (subject === "All" || person.subject === subject) &&
    (time === "All" || person.time === time) &&
    (style === "All" || person.style === style)
  );

  matchCount.textContent = `${visible.length} ${visible.length === 1 ? "match" : "matches"}`;

  if (!visible.length) {
    matchGrid.innerHTML = '<div class="empty"><h3>No matches yet</h3><p>Try changing one of the filters.</p></div>';
    return;
  }

  matchGrid.innerHTML = visible.map((person, index) => `
    <article class="match-card ${index === 0 ? "featured" : ""}">
      <div>
        <div class="card-top">
          <div class="person">
            <div class="person-avatar">${person.initials}</div>
            <div>
              <h3>${person.name}</h3>
              <p>${person.grade}</p>
            </div>
          </div>
          <span class="score">${person.score}%</span>
        </div>
        <div class="tags">
          <span class="tag">${person.subject}</span>
          <span class="tag">${person.time}</span>
          <span class="tag">${person.style}</span>
        </div>
      </div>
      <div class="card-bottom">
        <p>Available to study</p>
        <button class="connect" type="button" aria-label="Connect with ${person.name}" data-name="${person.name}">＋</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".connect").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.toggle("sent");
      const sent = button.classList.contains("sent");
      button.textContent = sent ? "✓" : "＋";
      button.setAttribute("aria-label", `${sent ? "Cancel request to" : "Connect with"} ${button.dataset.name}`);
      showToast(sent ? `Study request sent to ${button.dataset.name}` : `Request cancelled`);
    });
  });
}

[subjectFilter, timeFilter, styleFilter].forEach((filter) => {
  filter.addEventListener("change", renderMatches);
});

document.getElementById("profileButton").addEventListener("click", () => dialog.showModal());
document.querySelector(".avatar").addEventListener("click", () => dialog.showModal());
document.getElementById("closeProfile").addEventListener("click", () => dialog.close());

document.getElementById("profileForm").addEventListener("submit", (event) => {
  event.preventDefault();
  subjectFilter.value = document.getElementById("profileSubject").value;
  timeFilter.value = document.getElementById("profileTime").value;
  styleFilter.value = document.getElementById("profileStyle").value;
  renderMatches();
  dialog.close();
  showToast("Preferences saved");
});

renderMatches();
