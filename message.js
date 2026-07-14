// =============================
// WhatsApp Message Handling
// =============================

function formatDatePlaceholder(date = new Date()) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTimePlaceholder(date = new Date()) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function replacePlaceholders(template, contact) {
  const now = new Date();

  return template
    .replace(/\{name\}/g, contact.name)
    .replace(/\{phone\}/g, contact.phone)
    .replace(/\{date\}/g, formatDatePlaceholder(now))
    .replace(/\{time\}/g, formatTimePlaceholder(now));
}

function buildWhatsAppUrl(phone, message) {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile) {
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  return `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}

function sendWhatsApp(contacts, contactId) {
  const contact = contacts.find((c) => c.id === contactId);
  if (!contact) return contacts;

  const template = getWaMessage();
  const message = replacePlaceholders(template, contact);
  const url = buildWhatsAppUrl(contact.phone, message);

  completeContact(contacts, contactId);
  window.open(url, "_blank");

  return loadContacts();
}
