// =============================
// LocalStorage — Contact Data
// =============================

const CONTACTS_KEY = "contacts";
const WA_MESSAGE_KEY = "waMessage";

const DEFAULT_WA_MESSAGE =
`Hello {name}, 👋

Today's fresh leads are available.

Reply YES if interested.`;

function loadContacts() {
  const raw = localStorage.getItem(CONTACTS_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveContacts(contacts) {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
}

function getWaMessage() {
  return localStorage.getItem(WA_MESSAGE_KEY) || DEFAULT_WA_MESSAGE;
}

function saveWaMessage(message) {
  localStorage.setItem(WA_MESSAGE_KEY, message);
}

function getStats(contacts) {
  const total = contacts.length;
  const pending = contacts.filter((c) => c.status === "Pending").length;
  const completed = contacts.filter((c) => c.status === "Completed").length;
  const completionPercent = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;

  return { total, pending, completed, completionPercent };
}

function addContact(contacts, { name, phone, note }) {
  const contact = {
    id: Date.now(),
    name,
    phone,
    note: note || "",
    status: "Pending",
    completedAt: null,
  };

  contacts.push(contact);
  saveContacts(contacts);
  return contact;
}

function updateContact(contacts, id, { name, phone, note }) {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return null;

  contact.name = name;
  contact.phone = phone;
  contact.note = note || "";
  saveContacts(contacts);
  return contact;
}

function deleteContact(contacts, id) {
  const next = contacts.filter((c) => c.id !== id);
  saveContacts(next);
  return next;
}

function completeContact(contacts, id) {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return contacts;

  contact.status = "Completed";
  contact.completedAt = new Date().toISOString();
  saveContacts(contacts);
  return contacts;
}

function resetAllStatus(contacts) {
  contacts.forEach((c) => {
    c.status = "Pending";
    c.completedAt = null;
  });
  saveContacts(contacts);
  return contacts;
}

function clearAllContacts() {
  saveContacts([]);
  return [];
}

function importContactsFromRows(contacts, rows) {
  rows.forEach((row) => {
    const cols = row.split(",");
    if (cols.length < 2) return;

    const status = (cols[3] || "Pending").trim();
    contacts.push({
      id: Date.now() + Math.random(),
      name: cols[0].trim(),
      phone: cols[1].trim(),
      note: (cols[2] || "").trim(),
      status,
      completedAt: status === "Completed" ? new Date().toISOString() : null,
    });
  });

  saveContacts(contacts);
  return contacts;
}

function exportContactsCsv(contacts) {
  let csv = "Name,Phone,Note,Status\n";
  contacts.forEach((c) => {
    csv += `${c.name},${c.phone},${c.note},${c.status}\n`;
  });
  return csv;
}

function filterContacts(contacts, { status, query }) {
  let filtered = contacts;

  if (status === "Pending" || status === "Completed") {
    filtered = filtered.filter((c) => c.status === status);
  }

  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.note || "").toLowerCase().includes(q)
    );
  }

  return filtered;
}

function sortContacts(contacts, sortBy, pageType) {
  const sorted = [...contacts];

  switch (sortBy) {
    case "oldest":
      sorted.sort((a, b) => a.id - b.id);
      break;
    case "az":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "za":
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "recently-completed":
      sorted.sort((a, b) => {
        const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return bTime - aTime;
      });
      break;
    case "oldest-completed":
      sorted.sort((a, b) => {
        const aTime = a.completedAt ? new Date(a.completedAt).getTime() : a.id;
        const bTime = b.completedAt ? new Date(b.completedAt).getTime() : b.id;
        return aTime - bTime;
      });
      break;
    case "newest":
    default:
      if (pageType === "completed") {
        sorted.sort((a, b) => {
          const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0;
          const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0;
          return bTime - aTime;
        });
      } else {
        sorted.sort((a, b) => b.id - a.id);
      }
      break;
  }

  return sorted;
}

function paginateContacts(contacts, page, perPage) {
  const total = contacts.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;
  const end = start + perPage;

  return {
    items: contacts.slice(start, end),
    page: safePage,
    perPage,
    total,
    totalPages,
    start: total === 0 ? 0 : start + 1,
    end: Math.min(end, total),
  };
}

function formatCompletedAt(isoString) {
  if (!isoString) return null;

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;

  const datePart = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const timePart = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return { datePart, timePart };
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
