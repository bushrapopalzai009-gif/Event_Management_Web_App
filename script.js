// ── Initial Events Data ──
let events = [
  {
    id: Date.now() + 1,
    name: "Tech Summit 2025",
    date: "2025-08-15",
    description: "A gathering of top tech innovators and developers from around the world."
  },
  {
    id: Date.now() + 2,
    name: "Music Fest",
    date: "2025-07-04",
    description: "An outdoor music festival featuring local and international artists."
  },
  {
    id: Date.now() + 3,
    name: "Art Exhibition",
    date: "2024-12-10",
    description: "A showcase of contemporary art from emerging and established artists."
  }
];

// ── DOM References ──
const eventForm    = document.getElementById("eventForm");
const eventList    = document.getElementById("eventList");
const searchInput  = document.getElementById("searchInput");
const warningMsg   = document.getElementById("warningMsg");

// ── Set Footer Year ──
document.getElementById("year").textContent = new Date().getFullYear();

// ── Render Events ──
function renderEvents(list) {
  eventList.innerHTML = "";

  if (list.length === 0) {
    eventList.innerHTML = '<p class="no-events">No events found.</p>';
    return;
  }

  list.forEach(event => {
    const today   = new Date().toISOString().split("T")[0];
    const isPast  = event.date < today;

    const card = document.createElement("div");
    card.classList.add("event-card");
    if (isPast) card.classList.add("past");

    card.innerHTML = `
      <h3>${event.name}</h3>
      <span class="date">📅 ${formatDate(event.date)}</span>
      <p>${event.description}</p>
      <button class="btn-delete" data-id="${event.id}">🗑 Delete</button>
    `;

    eventList.appendChild(card);
  });

  // Attach delete listeners
  document.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", () => deleteEvent(Number(btn.dataset.id)));
  });
}

// ── Format Date for Display ──
function formatDate(dateStr) {
  const options = { year: "numeric", month: "long", day: "numeric" };
  return new Date(dateStr + "T00:00:00").toLocaleDateString(undefined, options);
}

// ── Sort Events by Date ──
function getSorted(list) {
  return [...list].sort((a, b) => new Date(a.date) - new Date(b.date));
}

// ── Add Event ──
eventForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const desc = document.getElementById("eventDesc").value.trim();

  if (!name || !date || !desc) {
    warningMsg.classList.remove("hidden");
    return;
  }

  warningMsg.classList.add("hidden");

  events.push({ id: Date.now(), name, date, description: desc });
  eventForm.reset();
  renderEvents(getSorted(events));
});

// ── Delete Event ──
function deleteEvent(id) {
  events = events.filter(ev => ev.id !== id);
  const query = searchInput.value.trim().toLowerCase();
  renderEvents(getSorted(getFiltered(query)));
}

// ── Search / Filter ──
function getFiltered(query) {
  if (!query) return events;
  return events.filter(ev =>
    ev.name.toLowerCase().includes(query) ||
    ev.date.includes(query)
  );
}

searchInput.addEventListener("input", function () {
  const query = this.value.trim().toLowerCase();
  renderEvents(getSorted(getFiltered(query)));
});

// ── Initial Render ──
renderEvents(getSorted(events));
