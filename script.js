// Starter events use offsets from today to keep this demo current year-round.
function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}
function dateFromToday(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return toISODate(date);
}
const initialEvents = [
  { id:"sample-design-forum", name:"Community Design Forum", date:dateFromToday(8), description:"Local designers share work, fresh ideas, and practical inspiration." },
  { id:"sample-robotics", name:"Winter Robotics Showcase", date:dateFromToday(24), description:"Student teams present their latest robotics projects and prototypes." },
  { id:"sample-web-workshop", name:"Web Creators Workshop", date:dateFromToday(-5), description:"A hands-on session exploring useful techniques for the modern web." }
];
const STORAGE_KEY = "event-horizon-events-v2";
const THEME_KEY = "event-horizon-theme";
const eventForm = document.getElementById("eventForm");
const eventList = document.getElementById("eventList");
const searchInput = document.getElementById("searchInput");
const warningMsg = document.getElementById("warningMsg");
const themeToggle = document.getElementById("themeToggle");

function loadEvents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.every(item =>
      item && typeof item.name === "string" &&
      typeof item.date === "string" &&
      typeof item.description === "string"
    )) return saved;
  } catch (error) {
    console.warn("Saved events could not be read; using the sample schedule.", error);
  }
  return [...initialEvents];
}
let events = loadEvents();

function localDateString(date = new Date()) { return toISODate(date); }
function formatDate(dateString, options = { weekday:"short", year:"numeric", month:"short", day:"numeric" }) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString(undefined, options);
}
function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}
function saveEvents() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(events)); }
  catch (error) { console.warn("Events could not be saved in this browser.", error); }
}
function updateSummary() {
  const today = localDateString();
  const upcoming = events.filter(item => item.date >= today).length;
  document.getElementById("totalCount").textContent = events.length;
  document.getElementById("upcomingCount").textContent = upcoming;
  document.getElementById("pastCount").textContent = events.length - upcoming;
}
function sortEventsByDate() {
  events.sort((first, second) =>
    first.date.localeCompare(second.date) || first.name.localeCompare(second.name)
  );
}
function renderEvents() {
  sortEventsByDate();
  updateSummary();
  const today = localDateString();
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visibleEvents = events.filter(item => {
    const readableDate = formatDate(item.date).toLocaleLowerCase();
    return item.name.toLocaleLowerCase().includes(query) ||
      item.date.includes(query) || readableDate.includes(query);
  });
  document.getElementById("eventCount").textContent =
    visibleEvents.length + " " + (visibleEvents.length === 1 ? "event" : "events");
  if (!visibleEvents.length) {
    eventList.innerHTML =
      '<div class="empty-state"><strong>' +
      (events.length ? "No matching events" : "Your schedule is clear") +
      '</strong><p>' +
      (events.length ? "Try a different name or date." : "Add your first event to start building the schedule.") +
      "</p></div>";
    return;
  }

  eventList.innerHTML = visibleEvents.map(item => {
    const isPast = item.date < today;
    const month = formatDate(item.date, { month:"short" }).replace(".", "");
    const parts = item.date.split("-");
    const year = parts[0];
    const day = parts[2];
    const safeId = escapeHtml(String(item.id));
    return '<article class="event-card ' + (isPast ? "past" : "upcoming") + '">' +
      '<div class="event-date-block" aria-label="' + formatDate(item.date) + '">' +
        "<span>" + escapeHtml(month) + "</span><strong>" + escapeHtml(day) + "</strong><small>" + escapeHtml(year) + "</small>" +
      '</div><div class="event-main"><div class="event-card-top">' +
        '<span class="event-status ' + (isPast ? "past" : "upcoming") + '">' + (isPast ? "Past event" : "Upcoming") + "</span>" +
        '<span class="event-full-date">' + formatDate(item.date) + "</span>" +
      "</div><h3>" + escapeHtml(item.name) + "</h3><p>" + escapeHtml(item.description) + "</p></div>" +
      '<button class="delete-button" type="button" data-event-id="' + safeId +
      '" aria-label="Delete ' + escapeHtml(item.name) + '"><span aria-hidden="true">×</span><span>Delete</span></button></article>';
  }).join("");
}
function makeEventId() {
  return globalThis.crypto?.randomUUID?.() ||
    "event-" + Date.now() + "-" + Math.random().toString(16).slice(2);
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
  events.push({ id:makeEventId(), name, date, description });
  saveEvents();
  eventForm.reset();
  renderEvents();
  document.getElementById("eventName").focus();
});
eventForm.addEventListener("input", () => {
  const complete = document.getElementById("eventName").value.trim() &&
    document.getElementById("eventDate").value &&
    document.getElementById("eventDesc").value.trim();
  if (complete) warningMsg.hidden = true;
});
eventList.addEventListener("click", event => {
  const button = event.target.closest("button[data-event-id]");
  if (!button) return;
  events = events.filter(item => String(item.id) !== button.dataset.eventId);
  saveEvents();
  renderEvents();
});
searchInput.addEventListener("input", renderEvents);
document.getElementById("currentYear").textContent = new Date().getFullYear();

function applyTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  document.getElementById("themeIcon").textContent = dark ? "☼" : "◐";
  document.getElementById("themeLabel").textContent = dark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  if (persist) {
    try { localStorage.setItem(THEME_KEY, theme); }
    catch (error) { console.warn("Theme preference could not be saved.", error); }
  }
}
let savedTheme = "light";
try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; }
catch (error) { console.warn("Theme preference could not be loaded.", error); }
applyTheme(savedTheme, false);
themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
renderEvents();
