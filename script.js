// =============================
// Shared Application Logic
// =============================

const PAGE_SIZE = 25;

let contacts = loadContacts();
let editingId = null;
let confirmResolve = null;

// =============================
// Navigation
// =============================

function updateNavCounts() {
  contacts = loadContacts();
  const stats = getStats(contacts);

  const pendingEl = document.getElementById("navPendingCount");
  const completedEl = document.getElementById("navCompletedCount");

  if (pendingEl) pendingEl.textContent = stats.pending;
  if (completedEl) completedEl.textContent = stats.completed;
}

function getPageType() {
  const page = document.body.dataset.page;
  if (page !== "pending") return page;

  const params = new URLSearchParams(window.location.search);
  return params.get("view") === "all" ? "all" : "pending";
}

function initNav() {
  updateNavCounts();

  const pageType = getPageType();
  const currentPage = document.body.dataset.page;

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === currentPage);
  });

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.filter === pageType);
  });
}

// =============================
// Toast
// =============================

function toast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;

  t.innerHTML = msg;
  t.className = "toast";
  t.style.display = "block";

  setTimeout(() => {
    t.style.display = "none";
  }, 2000);
}

function toastWarning(msg) {
  const t = document.getElementById("toast");
  if (!t) return;

  t.innerHTML = msg;
  t.className = "toast toast-warning";
  t.style.display = "block";

  setTimeout(() => {
    t.style.display = "none";
  }, 2500);
}

// =============================
// Confirm Modal
// =============================

function showConfirm(title, message, okLabel = "Delete") {
  return new Promise((resolve) => {
    const confirmModal = document.getElementById("confirmModal");
    if (!confirmModal) {
      resolve(window.confirm(message));
      return;
    }

    document.getElementById("confirmTitle").textContent = title;
    document.getElementById("confirmMessage").textContent = message;
    document.getElementById("confirmOk").textContent = okLabel;

    confirmModal.style.display = "flex";
    confirmResolve = resolve;
  });
}

function initConfirmModal() {
  const confirmOk = document.getElementById("confirmOk");
  const confirmCancel = document.getElementById("confirmCancel");
  const confirmModal = document.getElementById("confirmModal");

  if (!confirmModal) return;

  confirmOk.onclick = () => {
    confirmModal.style.display = "none";
    if (confirmResolve) confirmResolve(true);
    confirmResolve = null;
  };

  confirmCancel.onclick = () => {
    confirmModal.style.display = "none";
    if (confirmResolve) confirmResolve(false);
    confirmResolve = null;
  };
}

// =============================
// Add / Edit Modals
// =============================

function initAddModal() {
  const popup = document.getElementById("popup");
  const addBtn = document.getElementById("addBtn");
  const saveBtn = document.getElementById("saveContact");

  if (!popup || !addBtn || !saveBtn) return;

  addBtn.onclick = () => {
    popup.style.display = "flex";
  };

  saveBtn.onclick = () => {
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const note = document.getElementById("note").value.trim();

    if (name === "" || phone === "") {
      toastWarning("Please fill all required details");
      return;
    }

    contacts = loadContacts();
    addContact(contacts, { name, phone, note });
    contacts = loadContacts();

    popup.style.display = "none";
    document.getElementById("name").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("note").value = "";

    refreshCurrentPage();
    toast("Contact saved successfully");
  };
}

function initEditModal() {
  const editPopup = document.getElementById("editPopup");
  if (!editPopup) return;

  document.getElementById("cancelEdit").onclick = () => {
    editPopup.style.display = "none";
    editingId = null;
  };

  document.getElementById("saveEdit").onclick = () => {
    const name = document.getElementById("editName").value.trim();
    const phone = document.getElementById("editPhone").value.trim();
    const note = document.getElementById("editNote").value.trim();

    if (name === "" || phone === "") {
      toastWarning("Please fill all required details");
      return;
    }

    contacts = loadContacts();
    updateContact(contacts, editingId, { name, phone, note });
    contacts = loadContacts();

    editPopup.style.display = "none";
    editingId = null;

    refreshCurrentPage();
    toast("Contact updated successfully");
  };
}

function editContact(id) {
  contacts = loadContacts();
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  editingId = id;
  document.getElementById("editName").value = contact.name;
  document.getElementById("editPhone").value = contact.phone;
  document.getElementById("editNote").value = contact.note || "";
  document.getElementById("editPopup").style.display = "flex";
}

async function deleteContactById(id) {
  contacts = loadContacts();
  const contact = contacts.find((c) => c.id === id);
  const name = contact ? contact.name : "this contact";

  if (!(await showConfirm("Delete Contact", `Delete ${name}?`))) return;

  contacts = deleteContact(contacts, id);
  refreshCurrentPage();
  toast("Contact deleted");
}

function handleContactAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  if (action === "edit") editContact(id);
  if (action === "delete") deleteContactById(id);
  if (action === "whatsapp") {
    contacts = loadContacts();
    contacts = sendWhatsApp(contacts, id);
    refreshCurrentPage();
  }
}

function initModalBackdrop() {
  window.addEventListener("click", (e) => {
    const popup = document.getElementById("popup");
    const editPopup = document.getElementById("editPopup");
    const confirmModal = document.getElementById("confirmModal");

    if (e.target === popup) popup.style.display = "none";
    if (e.target === editPopup) editPopup.style.display = "none";
    if (e.target === confirmModal) {
      confirmModal.style.display = "none";
      if (confirmResolve) confirmResolve(false);
      confirmResolve = null;
    }
  });
}

// =============================
// Home Dashboard
// =============================

function updateDashboard() {
  contacts = loadContacts();
  const stats = getStats(contacts);

  const totalEl = document.getElementById("total");
  const pendingEl = document.getElementById("pending");
  const doneEl = document.getElementById("done");
  const completionEl = document.getElementById("completionPercent");
  const progressBar = document.getElementById("progressBar");
  const progressText = document.getElementById("progressText");

  if (totalEl) totalEl.textContent = stats.total;
  if (pendingEl) pendingEl.textContent = stats.pending;
  if (doneEl) doneEl.textContent = stats.completed;
  if (completionEl) completionEl.textContent = `${stats.completionPercent}%`;
  if (progressBar) progressBar.style.width = `${stats.completionPercent}%`;
  if (progressText) progressText.textContent = `${stats.completionPercent}%`;
}

function initHomePage() {
  const waMessageBox = document.getElementById("waMessage");
  const saveMessageBtn = document.getElementById("saveMessageBtn");

  if (waMessageBox) waMessageBox.value = getWaMessage();

  if (saveMessageBtn) {
    saveMessageBtn.onclick = () => {
      const message = waMessageBox.value.trim();
      if (message === "") {
        toastWarning("Message cannot be empty");
        return;
      }
      saveWaMessage(message);
      toast("WhatsApp message saved");
    };
  }

  const exportBtn = document.getElementById("exportBtn");
  if (exportBtn) {
    exportBtn.onclick = () => {
      contacts = loadContacts();
      const csv = exportContactsCsv(contacts);
      const blob = new Blob([csv]);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "contacts.csv";
      a.click();
      toast("Contacts exported");
    };
  }

  const csvFile = document.getElementById("csvFile");
  if (csvFile) {
    csvFile.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        contacts = loadContacts();
        const rows = reader.result.split("\n");
        rows.shift();
        importContactsFromRows(contacts, rows.filter((r) => r.trim()));
        contacts = loadContacts();
        refreshCurrentPage();
        toast("Contacts imported");
      };
      reader.readAsText(file);
      e.target.value = "";
    });
  }

  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.onclick = async () => {
      if (!(await showConfirm("Reset Status", "Reset all contacts to Pending?", "Reset"))) return;
      contacts = loadContacts();
      resetAllStatus(contacts);
      contacts = loadContacts();
      refreshCurrentPage();
      toast("All contacts reset to Pending");
    };
  }

  const clearBtn = document.getElementById("clearBtn");
  if (clearBtn) {
    clearBtn.onclick = async () => {
      if (!(await showConfirm("Clear All", "Delete ALL contacts?", "Delete All"))) return;
      contacts = clearAllContacts();
      refreshCurrentPage();
      toast("All contacts deleted");
    };
  }

  updateDashboard();
}

// =============================
// Contact List Pages
// =============================

function getListState() {
  const searchEl = document.getElementById("search");
  const sortEl = document.getElementById("sortSelect");
  const pageEl = document.getElementById("currentPage");

  return {
    query: searchEl ? searchEl.value.trim() : "",
    sortBy: sortEl ? sortEl.value : "newest",
    page: pageEl ? Number(pageEl.value) || 1 : 1,
  };
}

function renderContactCard(contact, pageType) {
  const noteHtml = contact.note
    ? `<p class="contact-note"><i class="fa-solid fa-note-sticky"></i> ${escapeHtml(contact.note)}</p>`
    : "";

  const isCompleted = contact.status === "Completed";
  const statusClass = isCompleted ? "done" : "pending";

  let completedHtml = "";
  if (pageType === "completed" || (pageType === "all" && isCompleted)) {
    const formatted = formatCompletedAt(contact.completedAt);
    completedHtml = formatted
      ? `<div class="completed-time">
          <span class="completed-label">Completed</span>
          <span>${formatted.datePart}</span>
          <span>${formatted.timePart}</span>
        </div>`
      : `<div class="completed-time"><span class="completed-label">Completed</span></div>`;
  }

  const statusBadge =
    pageType === "all"
      ? `<span class="status ${statusClass}">${contact.status}</span>`
      : "";

  const whatsappBtn =
    pageType === "pending" || (pageType === "all" && !isCompleted)
      ? `<button class="whatsapp" data-action="whatsapp" data-id="${contact.id}">
          <i class="fa-brands fa-whatsapp"></i> WhatsApp
        </button>`
      : "";

  const actionsClass =
    pageType === "completed" || (pageType === "all" && isCompleted)
      ? "actions actions-two"
      : "actions";

  return `
    <div class="contact">
      <h3><i class="fa-solid fa-user"></i> ${escapeHtml(contact.name)}</h3>
      <p><i class="fa-solid fa-phone"></i> ${escapeHtml(contact.phone)}</p>
      ${noteHtml}
      ${statusBadge}
      ${completedHtml}
      <div class="${actionsClass}">
        <button class="edit" data-action="edit" data-id="${contact.id}">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        ${whatsappBtn}
        <button class="delete" data-action="delete" data-id="${contact.id}">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </div>
    </div>
  `;
}

function renderPagination(pagination, container) {
  if (!container) return;

  const { page, totalPages, start, end, total } = pagination;

  if (total === 0) {
    container.innerHTML = "";
    return;
  }

  const pages = buildPageNumbers(page, totalPages);

  container.innerHTML = `
    <div class="pagination-info">Showing ${start}–${end} of ${total.toLocaleString()}</div>
    <div class="pagination-controls">
      <button class="page-btn" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>
        <i class="fa-solid fa-chevron-left"></i> Previous
      </button>
      <div class="page-numbers">
        ${pages
          .map((p) =>
            p === "..."
              ? `<span class="page-ellipsis">...</span>`
              : `<button class="page-num ${p === page ? "active" : ""}" data-page="${p}">${p}</button>`
          )
          .join("")}
      </div>
      <button class="page-btn" data-page="${page + 1}" ${page >= totalPages ? "disabled" : ""}>
        Next <i class="fa-solid fa-chevron-right"></i>
      </button>
    </div>
  `;
}

function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = [1];

  if (current > 3) pages.push("...");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (current < total - 2) pages.push("...");
  pages.push(total);

  return pages;
}

function renderContactListPage(pageType) {
  const listEl = document.getElementById("contactList");
  const paginationEl = document.getElementById("pagination");
  const emptyEl = document.getElementById("emptyState");
  const pageInput = document.getElementById("currentPage");
  const pageHeader = document.querySelector(".page-header h1");
  const pageSubtitle = document.querySelector(".page-subtitle");

  if (!listEl) return;

  const resolvedType = pageType === "pending" ? getPageType() : pageType;

  if (pageHeader && resolvedType === "all") {
    pageHeader.innerHTML = '<i class="fa-solid fa-users"></i> All Contacts';
    if (pageSubtitle) pageSubtitle.textContent = "Browse your full contact list";
  } else if (pageHeader && resolvedType === "pending") {
    pageHeader.innerHTML = '<i class="fa-solid fa-clock"></i> Pending Contacts';
    if (pageSubtitle) pageSubtitle.textContent = "Send WhatsApp messages to move contacts to Completed";
  }

  contacts = loadContacts();
  const state = getListState();
  const statusFilter =
    resolvedType === "pending" ? "Pending" : resolvedType === "completed" ? "Completed" : null;

  let filtered = filterContacts(contacts, { status: statusFilter, query: state.query });
  filtered = sortContacts(filtered, state.sortBy, resolvedType);

  const pagination = paginateContacts(filtered, state.page, PAGE_SIZE);
  if (pageInput) pageInput.value = pagination.page;

  if (pagination.total === 0) {
    listEl.innerHTML = "";
    if (emptyEl) {
      emptyEl.style.display = "block";
      if (resolvedType === "all") {
        emptyEl.querySelector("h3").textContent = "No contacts yet";
        emptyEl.querySelector("p").textContent = "Add contacts from the Home page or import a CSV file.";
      } else if (resolvedType === "pending") {
        emptyEl.querySelector("h3").textContent = "No pending contacts";
        emptyEl.querySelector("p").textContent = "Add contacts from the Home page or import a CSV file.";
      }
    }
  } else {
    if (emptyEl) emptyEl.style.display = "none";
    listEl.innerHTML = pagination.items
      .map((contact) => renderContactCard(contact, resolvedType))
      .join("");
  }

  renderPagination(pagination, paginationEl);
  updateNavCounts();
}

function goToPage(page) {
  const pageInput = document.getElementById("currentPage");
  if (pageInput) pageInput.value = page;
  renderContactListPage(document.body.dataset.page);
}

function initListPage(pageType) {
  const searchEl = document.getElementById("search");
  const sortEl = document.getElementById("sortSelect");
  const listEl = document.getElementById("contactList");
  const paginationEl = document.getElementById("pagination");

  if (searchEl) {
    searchEl.addEventListener("input", () => {
      const pageInput = document.getElementById("currentPage");
      if (pageInput) pageInput.value = 1;
      renderContactListPage(pageType);
    });
  }

  if (sortEl) {
    sortEl.addEventListener("change", () => {
      const pageInput = document.getElementById("currentPage");
      if (pageInput) pageInput.value = 1;
      renderContactListPage(pageType);
    });
  }

  if (listEl) {
    listEl.addEventListener("click", handleContactAction);
  }

  if (paginationEl) {
    paginationEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      goToPage(Number(btn.dataset.page));
    });
  }

  renderContactListPage(pageType);
}

// =============================
// Theme
// =============================

function initTheme() {
  const themeBtn = document.getElementById("themeBtn");
  if (!themeBtn) return;

  themeBtn.onclick = () => {
    document.body.classList.toggle("light");
    toast("Theme changed");
  };
}

// =============================
// Page Bootstrap
// =============================

function refreshCurrentPage() {
  const page = document.body.dataset.page;

  updateNavCounts();

  if (page === "home") {
    updateDashboard();
  } else {
    initNav();
    renderContactListPage(page);
  }
}

function initApp() {
  initNav();
  initConfirmModal();
  initAddModal();
  initEditModal();
  initModalBackdrop();
  initTheme();

  const page = document.body.dataset.page;

  if (page === "home") {
    initHomePage();
  } else if (page === "pending" || page === "completed") {
    initListPage(page);
  }
}

document.addEventListener("DOMContentLoaded", initApp);
