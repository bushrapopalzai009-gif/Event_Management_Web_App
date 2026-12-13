let events = [
  { id: 1, name: "Tech Summit 2025",  date: "2025-08-15", category: "Tech",     description: "A gathering of top tech innovators and developers from around the world." },
  { id: 2, name: "Music Fest",         date: "2025-07-04", category: "Music",    description: "An outdoor music festival featuring local and international artists." },
  { id: 3, name: "Art Exhibition",     date: "2024-12-10", category: "Art",      description: "A showcase of contemporary art from emerging and established artists." },
  { id: 4, name: "Business Expo",      date: "2025-09-20", category: "Business", description: "Connect with industry leaders and explore new business opportunities." },
  { id: 5, name: "Food Carnival",      date: "2025-06-28", category: "Food",     description: "A celebration of global cuisines with live cooking demos and tastings." }
];

const eventForm   = document.getElementById("eventForm");
const eventList   = document.getElementById("eventList");
const searchInput = document.getElementById("searchInput");
const warningMsg  = document.getElementById("warningMsg");
const toast       = document.getElementById("toast");
const overlay     = document.getElementById("overlay");
const confirmDlg  = document.getElementById("confirmDialog");
const confirmMsg  = document.getElementById("confirmMsg");
const btnCancel   = document.getElementById("btnCancel");
const btnConfirm  = document.getElementById("btnConfirmDelete");
const modal       = document.getElementById("eventModal");
const modalClose  = document.getElementById("modalClose");
const sortSelect  = document.getElementById("sortSelect");
const viewGrid    = document.getElementById("viewGrid");
const viewList    = document.getElementById("viewList");
const spotlight   = document.getElementById("spotlight");
const themeToggle = document.getElementById("themeToggle");
const nameInput   = document.getElementById("eventName");
const descInput   = document.getElementById("eventDesc");
const nameCounter = document.getElementById("nameCounter");
const descCounter = document.getElementById("descCounter");

const yr = new Date().getFullYear();
document.getElementById("yearFooter").textContent = yr;

let activeFilter   = "all";
let activeCategory = "all";
let currentSort    = "date-asc";
let currentView    = "grid";
let pendingDeleteId = null;
let toastTimer;

/* ── Theme ── */
const savedTheme = localStorage.getItem("eh-theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);
document.getElementById("themeIcon").textContent = savedTheme === "dark" ? "☀️" : "🌙";
themeToggle.addEventListener("click", () => {
  const cur  = document.documentElement.getAttribute("data-theme");
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("eh-theme", next);
  document.getElementById("themeIcon").textContent = next === "dark" ? "☀️" : "🌙";
});

/* ── Live Clock ── */
function updateClock() {
  document.getElementById("liveClock").textContent =
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
updateClock();
setInterval(updateClock, 1000);

/* ── Toast ── */
function showToast(msg, type = "success") {
  toast.innerHTML = `<span class="toast-dot ${type === "delete" ? "red" : ""}"></span>${msg}`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

/* ── Helpers ── */
function getToday() { return new Date().toISOString().split("T")[0]; }

function formatDate(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function daysUntil(dateStr) {
  const diff = Math.ceil((new Date(dateStr + "T00:00:00") - new Date().setHours(0,0,0,0)) / 86400000);
  if (diff === 0) return "Today!";
  if (diff === 1) return "Tomorrow";
  if (diff < 0)  return `${Math.abs(diff)} days ago`;
  return `In ${diff} days`;
}

function getThisWeekRange() {
  const now = new Date(); now.setHours(0,0,0,0);
  const day = now.getDay();
  const mon = new Date(now); mon.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  return [mon.toISOString().split("T")[0], sun.toISOString().split("T")[0]];
}

/* ── Stats ── */
function updateStats() {
  const today = getToday();
  const [wStart, wEnd] = getThisWeekRange();
  const upcoming = events.filter(e => e.date >= today).length;
  const thisWeek = events.filter(e => e.date >= wStart && e.date <= wEnd).length;
  document.getElementById("statTotal").textContent    = events.length;
  document.getElementById("statUpcoming").textContent = upcoming;
  document.getElementById("statPast").textContent     = events.length - upcoming;
  document.getElementById("statThisWeek").textContent = thisWeek;
}

/* ── Spotlight ── */
function updateSpotlight() {
  const today = getToday();
  const next = [...events].filter(e => e.date >= today).sort((a,b) => new Date(a.date) - new Date(b.date))[0];
  if (!next) { spotlight.style.display = "none"; return; }
  spotlight.style.display = "block";
  document.getElementById("spotlightName").textContent     = next.name;
  document.getElementById("spotlightCountdown").textContent = `${formatDate(next.date)} · ${daysUntil(next.date)}`;
}

/* ── Category Chips ── */
function buildCategoryChips() {
  const chips = document.getElementById("categoryChips");
  const cats  = ["all", ...new Set(events.map(e => e.category))];
  chips.innerHTML = cats.map(c => `
    <button class="cat-chip ${c === activeCategory ? "active" : ""}" data-cat="${c}">
      ${c === "all" ? "All Categories" : c}
    </button>`).join("");
  chips.querySelectorAll(".cat-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      buildCategoryChips();
      refresh();
    });
  });
}

/* ── Filter & Sort ── */
function applyFilter(list) {
  const today = getToday();
  const [wStart, wEnd] = getThisWeekRange();
  if (activeFilter === "upcoming") list = list.filter(e => e.date >= today);
  if (activeFilter === "past")     list = list.filter(e => e.date < today);
  if (activeFilter === "week")     list = list.filter(e => e.date >= wStart && e.date <= wEnd);
  if (activeCategory !== "all")    list = list.filter(e => e.category === activeCategory);
  return list;
}

function applySort(list) {
  return [...list].sort((a, b) => {
    if (currentSort === "date-asc")  return new Date(a.date) - new Date(b.date);
    if (currentSort === "date-desc") return new Date(b.date) - new Date(a.date);
    if (currentSort === "name-asc")  return a.name.localeCompare(b.name);
    if (currentSort === "name-desc") return b.name.localeCompare(a.name);
    return 0;
  });
}

function getSearchFiltered(query) {
  if (!query) return events;
  return events.filter(e =>
    e.name.toLowerCase().includes(query) ||
    e.date.includes(query) ||
    (e.category || "").toLowerCase().includes(query)
  );
}

/* ── Render ── */
function renderEvents(list) {
  eventList.innerHTML = "";
  eventList.className = `event-list ${currentView}-view`;
  const filtered = applySort(applyFilter(list));
  if (filtered.length === 0) {
    eventList.innerHTML = `<div class="no-events"><span class="no-events-icon">📭</span>No events found</div>`;
    return;
  }
  const today = getToday();
  filtered.forEach((ev, i) => {
    const isPast = ev.date < today;
    const card   = document.createElement("div");
    card.classList.add("event-card");
    if (isPast) card.classList.add("past");
    card.dataset.cat = ev.category || "Other";
    card.style.animationDelay = `${i * 0.04}s`;
    card.innerHTML = `
      <div class="card-accent-bar"></div>
      <div class="card-body">
        <div class="card-top-row">
          <h3>${ev.name}</h3>
          <span class="card-status ${isPast ? "past" : "upcoming"}">${isPast ? "Past" : "Live"}</span>
        </div>
        <span class="card-cat-tag">${ev.category || "Other"}</span>
        <span class="date">📅 ${formatDate(ev.date)}</span>
        <div class="card-countdown">${daysUntil(ev.date)}</div>
        <p>${ev.description || ""}</p>
      </div>
      <div class="card-footer">
        <button class="btn-view" data-id="${ev.id}">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Details
        </button>
        <button class="btn-delete" data-id="${ev.id}">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          Delete
        </button>
      </div>`;
    eventList.appendChild(card);
  });
  eventList.querySelectorAll(".btn-delete").forEach(btn =>
    btn.addEventListener("click", e => { e.stopPropagation(); askDelete(Number(btn.dataset.id)); })
  );
  eventList.querySelectorAll(".btn-view").forEach(btn =>
    btn.addEventListener("click", e => { e.stopPropagation(); openModal(Number(btn.dataset.id)); })
  );
  eventList.querySelectorAll(".event-card").forEach(card =>
    card.addEventListener("click", () => openModal(Number(card.querySelector(".btn-view").dataset.id)))
  );
}

/* ── Modal ── */
function openModal(id) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  const isPast = ev.date < getToday();
  document.getElementById("modalCategory").textContent  = ev.category || "Other";
  document.getElementById("modalStatus").textContent    = isPast ? "Past" : "Upcoming";
  document.getElementById("modalName").textContent      = ev.name;
  document.getElementById("modalDate").textContent      = "📅 " + formatDate(ev.date);
  document.getElementById("modalCountdown").textContent = daysUntil(ev.date);
  document.getElementById("modalDesc").textContent      = ev.description || "No description provided.";
  overlay.classList.add("show");
  modal.classList.add("show");
}
function closeAll() {
  modal.classList.remove("show");
  confirmDlg.classList.remove("show");
  overlay.classList.remove("show");
  pendingDeleteId = null;
}
modalClose.addEventListener("click", closeAll);
overlay.addEventListener("click", closeAll);

/* ── Confirm Delete ── */
function askDelete(id) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  pendingDeleteId = id;
  confirmMsg.textContent = `Delete "${ev.name}"? This cannot be undone.`;
  overlay.classList.add("show");
  confirmDlg.classList.add("show");
}
btnCancel.addEventListener("click", closeAll);
btnConfirm.addEventListener("click", () => {
  if (!pendingDeleteId) return;
  const ev = events.find(e => e.id === pendingDeleteId);
  events = events.filter(e => e.id !== pendingDeleteId);
  closeAll();
  refresh();
  if (ev) showToast(`"${ev.name}" deleted`, "delete");
});

/* ── Char Counters ── */
nameInput.addEventListener("input", () => {
  const len = nameInput.value.length;
  nameCounter.textContent = `${len} / 60`;
  nameCounter.classList.toggle("warn", len > 50);
});
descInput.addEventListener("input", () => {
  const len = descInput.value.length;
  descCounter.textContent = `${len} / 200`;
  descCounter.classList.toggle("warn", len > 170);
});

/* ── Form Submit ── */
eventForm.addEventListener("submit", function(e) {
  e.preventDefault();
  const name = nameInput.value.trim();
  const date = document.getElementById("eventDate").value;
  const desc = descInput.value.trim();
  const cat  = document.getElementById("eventCategory").value;
  if (!name || !date) { warningMsg.classList.remove("hidden"); return; }
  warningMsg.classList.add("hidden");
  events.push({ id: Date.now(), name, date, category: cat, description: desc });
  eventForm.reset();
  nameCounter.textContent = "0 / 60";
  descCounter.textContent = "0 / 200";
  refresh();
  showToast(`"${name}" added`);
});

/* ── Controls ── */
searchInput.addEventListener("input", refresh);
sortSelect.addEventListener("change", () => { currentSort = sortSelect.value; refresh(); });
viewGrid.addEventListener("click", () => { currentView = "grid"; viewGrid.classList.add("active"); viewList.classList.remove("active"); refresh(); });
viewList.addEventListener("click", () => { currentView = "list"; viewList.classList.add("active"); viewGrid.classList.remove("active"); refresh(); });
document.querySelectorAll(".filter-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".filter-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeFilter = tab.dataset.filter;
    refresh();
  });
});

/* ── Refresh ── */
function refresh() {
  const query = searchInput.value.trim().toLowerCase();
  renderEvents(getSearchFiltered(query));
  updateStats();
  updateSpotlight();
  buildCategoryChips();
}

refresh();
