// Predefined starting events, as required by the assignment.
const currentYear = new Date().getFullYear();
const initialEvents = [
  {
    id: 1,
    name: "Community Design Forum",
    date: `${currentYear}-12-18`,
    description: "A meetup for local designers to share ideas, work, and inspiration."
  },
  {
    id: 2,
    name: "Winter Robotics Showcase",
    date: `${currentYear + 1}-01-20`,
    description: "Student teams present their latest robotics projects and prototypes."
  },
  {
    id: 3,
    name: "Web Creators Workshop",
    date: `${currentYear}-12-08`,
    description: "A hands-on session exploring practical techniques for the modern web."
  }
];

let events = [...initialEvents];
const eventForm = document.getElementById("eventForm");
const eventList = document.getElementById("eventList");
const searchInput = document.getElementById("searchInput");
const warningMsg = document.getElementById("warningMsg");

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function sortEventsByDate() {
  events.sort((first, second) => first.date.localeCompare(second.date));
}

function renderEvents() {
  sortEventsByDate();
  const today = localDateString();
  const query = searchInput.value.trim().toLowerCase();
  const visibleEvents = events.filter(event =>
    event.name.toLowerCase().includes(query) || event.date.includes(query)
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

  eventList.innerHTML = visibleEvents.map(event => {
    const isPast = event.date < today;
    return `
      <article class="event-card ${isPast ? "past" : "upcoming"}">
        <div class="event-card-top">
          <span class="event-date">${formatDate(event.date)}</span>
          <span class="event-status ${isPast ? "past" : "upcoming"}">
            ${isPast ? "Past event" : "Upcoming"}
          </span>
        </div>
        <h3>${escapeHtml(event.name)}</h3>
        <p>${escapeHtml(event.description)}</p>
        <button class="delete-button" type="button" data-event-id="${event.id}">
          Delete event
        </button>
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
  const deleteButton = event.target.closest("button[data-event-id]");
  if (!deleteButton) return;

  const eventId = Number(deleteButton.dataset.eventId);
  events = events.filter(item => item.id !== eventId);
  renderEvents();
});

searchInput.addEventListener("input", renderEvents);
document.getElementById("currentYear").textContent = currentYear;

renderEvents();


// Persist the visitor theme preference in this browser.
const themeToggle = document.getElementById("themeToggle");
const themeKey = "event-horizon-theme";
function applyTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  const darkMode = theme === "dark";
  document.getElementById("themeIcon").textContent = darkMode ? "☼" : "◐";
  document.getElementById("themeLabel").textContent = darkMode ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", darkMode ? "Switch to light mode" : "Switch to dark mode");
  if (persist) localStorage.setItem(themeKey, theme);
}
applyTheme(localStorage.getItem(themeKey) || "light", false);
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
});
