// Predefined events for the assignment.
const currentYear = new Date().getFullYear();
const initialEvents = [
  { id: 1, name: "Community Design Forum", date: `${currentYear}-12-18`, description: "A meetup for local designers to share ideas, work, and inspiration." },
  { id: 2, name: "Winter Robotics Showcase", date: `${currentYear + 1}-01-20`, description: "Student teams present their latest robotics projects and prototypes." },
  { id: 3, name: "Web Creators Workshop", date: `${currentYear}-12-08`, description: "A hands-on session exploring practical techniques for the modern web." }
];

let events = [...initialEvents];
const eventForm = document.getElementById("eventForm");
const eventList = document.getElementById("eventList");
const searchInput = document.getElementById("searchInput");
const warningMsg = document.getElementById("warningMsg");

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function localDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(dateString) {
  return localDate(dateString).toLocaleDateString(undefined, {
    weekday: "short", year: "numeric", month: "short", day: "numeric"
  });
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function renderEvents() {
  events.sort((first, second) => first.date.localeCompare(second.date));
  const today = localDateString();
  const query = searchInput.value.trim().toLowerCase();
  const upcomingTotal = events.filter(item => item.date >= today).length;
  const pastTotal = events.length - upcomingTotal;
  document.getElementById("summaryTotal").textContent = events.length;
  document.getElementById("summaryUpcoming").textContent = upcomingTotal;
  document.getElementById("summaryPast").textContent = pastTotal;

  const visibleEvents = events.filter(item =>
    item.name.toLowerCase().includes(query) ||
    item.date.toLowerCase().includes(query) ||
    formatDate(item.date).toLowerCase().includes(query)
  );
  document.getElementById("eventCount").textContent =
    `${visibleEvents.length} ${visibleEvents.length === 1 ? "event" : "events"}`;

  if (visibleEvents.length === 0) {
    eventList.innerHTML = `
      <div class="empty-state">
        <strong>No events found</strong>
        <p>Try another name or date, or add a new event.</p>
      </div>`;
    return;
  }

  eventList.innerHTML = visibleEvents.map(item => {
    const isPast = item.date < today;
    const date = localDate(item.date);
    const month = date.toLocaleDateString(undefined, { month: "short" }).toUpperCase();
    return `
      <article class="event-card ${isPast ? "past" : "upcoming"}">
        <div class="event-date-block" aria-label="${formatDate(item.date)}">
          <span>${escapeHtml(month)}</span>
          <strong>${date.getDate()}</strong>
          <small>${date.getFullYear()}</small>
        </div>
        <div class="event-main">
          <div class="event-card-top">
            <span class="event-status ${isPast ? "past" : "upcoming"}">${isPast ? "Past event" : "Upcoming"}</span>
            <span class="event-full-date">${formatDate(item.date)}</span>
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
        <button class="delete-button" type="button" data-event-id="${item.id}" aria-label="Delete ${escapeHtml(item.name)}">Delete <span aria-hidden="true">×</span></button>
      </article>`;
  }).join("");
}

eventForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const description = document.getElementById("eventDesc").value.trim();
  if (!name || !date || !description) {
    warningMsg.hidden = false;
    return;
  }
  warningMsg.hidden = true;
  events.push({ id: Date.now(), name, date, description });
  eventForm.reset();
  renderEvents();
});

eventList.addEventListener("click", event => {
  const button = event.target.closest("button[data-event-id]");
  if (!button) return;
  const eventId = Number(button.dataset.eventId);
  events = events.filter(item => item.id !== eventId);
  renderEvents();
});

searchInput.addEventListener("input", renderEvents);
document.getElementById("currentYear").textContent = currentYear;
renderEvents();

// Save the selected color theme in this browser.
const themeToggle = document.getElementById("themeToggle");
const themeKey = "event-horizon-theme";
function applyTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  document.getElementById("themeIcon").textContent = isDark ? "☼" : "◐";
  document.getElementById("themeLabel").textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  if (persist) localStorage.setItem(themeKey, theme);
}
applyTheme(localStorage.getItem(themeKey) || "light", false);
themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
