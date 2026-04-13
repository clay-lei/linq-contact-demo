/** Current opening line for the active identity (identities listed in OPENING_POOLS). */
let openingStable = null;
let openingStableKey = null;

const form = document.getElementById('contactForm');
const submitButton = document.getElementById('submitButton');
const result = document.getElementById('result');
const preview = document.getElementById('messagePreview');
const templateBadge = document.getElementById('templateBadge');
const historyList = document.getElementById('historyList');
const copyButton = document.getElementById('copyButton');
const fillDemoButton = document.getElementById('fillDemoButton');
const changeOpeningButton = document.getElementById('changeOpeningButton');
const storedList = document.getElementById('storedList');
const refreshStoredButton = document.getElementById('refreshStoredButton');

const fields = {
  recipient: document.getElementById('recipient'),
  name: document.getElementById('name'),
  company: document.getElementById('company'),
  email: document.getElementById('email'),
  phone: document.getElementById('phone'),
  identity: document.getElementById('identity')
};

function syncOpeningStable(identity) {
  const pool = OPENING_POOLS[identity];
  if (!pool) {
    openingStable = null;
    openingStableKey = null;
    return;
  }
  if (openingStableKey !== identity || openingStable == null) {
    openingStable = pool[Math.floor(Math.random() * pool.length)];
    openingStableKey = identity;
  }
}

function buildPreviewMessage(link = '') {
  const name = fields.name.value.trim() || 'Your name';
  const company = fields.company.value.trim() || 'Your company';
  const email = fields.email.value.trim() || 'you@example.com';
  const phone = fields.phone.value.trim() || '+1 (555) 000-0000';
  const identity = document.getElementById('identity').value;

  syncOpeningStable(identity);

  let base;

  switch (identity) {
    case 'casual':
      base = `${openingStable}\n\n${name}\n${company}\n${email}\n${phone}`;
      break;
    case 'romantic':
      base = `${openingStable}\n\n${name}\n${company}\n${email}\n${phone}`;
      break;
    case 'poetic':
      base = `${openingStable}\n\n—\n\n${name}\n${company}\n${email}\n${phone}`;
      break;
    case 'noir':
      base = `${openingStable}\n\n${name}\n${company}\n${email}\n${phone}`;
      break;
    case 'ceo_brief':
      base = `${openingStable}\n\n• Name: ${name}\n• Org: ${company}\n• Email: ${email}\n• Phone: ${phone}`;
      break;
    case 'travel_postcard':
      base = `${openingStable}\n\n${name} — ${company}\n${email}\n${phone}`;
      break;
    case 'professional':
      base = `${openingStable}\n\nName: ${name}\nCompany: ${company}\nEmail: ${email}\nPhone: ${phone}`;
      break;
    default:
      base = `Dear,\n\nI wanted to share my contact information:\n\nName: ${name}\nCompany: ${company}\nEmail: ${email}\nPhone: ${phone}`;
  }

  if (link) {
    return `${base}\n\nView full profile:\n${link}`;
  }

  return base;
}

function pickRandomDifferent(lines, current) {
  if (!lines.length) return null;
  if (lines.length === 1) return lines[0];
  let next;
  let guard = 0;
  do {
    next = lines[Math.floor(Math.random() * lines.length)];
    guard++;
  } while (next === current && guard < 64);
  return next;
}

function reshuffleOpeningLine() {
  const identity = document.getElementById('identity').value;
  const pool = OPENING_POOLS[identity];
  if (pool) {
    openingStable = pickRandomDifferent(pool, openingStable);
    openingStableKey = identity;
  }
  renderPreview();
}

function renderPreview() {
  const identityValue = document.getElementById('identity').value;

  templateBadge.textContent = IDENTITY_LABELS[identityValue] || identityValue;

  changeOpeningButton.hidden = !OPENING_POOLS[identityValue];

  preview.textContent = buildPreviewMessage();
}

function escapeHtmlClient(s) {
  const div = document.createElement('div');
  div.textContent = s == null ? '' : String(s);
  return div.innerHTML;
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem('linqDemoHistory') || '[]');
  } catch {
    return [];
  }
}

function saveHistory(entry) {
  const current = getHistory();
  const updated = [entry, ...current].slice(0, 5);
  localStorage.setItem('linqDemoHistory', JSON.stringify(updated));
  renderHistory();
}

/** Replace http(s) URLs with path-only (hides host / LAN IP) for on-screen display. */
function redactUrlsForDisplay(text) {
  return String(text || '').replace(/https?:\/\/[^\s<>"']+/gi, (raw) => {
    try {
      const u = new URL(raw);
      return `${u.pathname}${u.search || ''}` || '[link]';
    } catch {
      return '[link]';
    }
  });
}

function removeHistoryAt(index) {
  const current = getHistory();
  if (index < 0 || index >= current.length) return;
  current.splice(index, 1);
  localStorage.setItem('linqDemoHistory', JSON.stringify(current));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();

  if (!history.length) {
    historyList.innerHTML = '<div class="muted">No messages sent yet.</div>';
    return;
  }

  historyList.innerHTML = history
    .map(
      (item, index) => `
            <div class="history-item">
            <div class="history-item-head">
            <strong>Sent to ${escapeHtmlClient(item.recipient)}</strong>
            <button type="button" class="secondary-btn history-delete" data-history-index="${index}">Remove</button>
            </div>
            <span>${escapeHtmlClient(redactUrlsForDisplay(item.preview))}</span>
            <br/>
            <a href="${escapeHtmlClient(item.link)}" target="_blank" rel="noopener" style="color:#84cc16;font-size:12px;">
                View profile →
            </a>
            </div>
        `
    )
    .join('');
}

historyList.addEventListener('click', (e) => {
  const btn = e.target.closest('.history-delete');
  if (!btn || !historyList.contains(btn)) return;
  const index = Number(btn.getAttribute('data-history-index'));
  if (Number.isNaN(index)) return;
  removeHistoryAt(index);
});

function formatStoredDate(ts) {
  if (ts == null) return '—';
  try {
    return new Date(ts).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  } catch {
    return '—';
  }
}

async function renderStoredContacts() {
  if (!storedList) return;
  storedList.innerHTML = '<div class="muted">Loading…</div>';
  try {
    const res = await fetch('/api/contacts');
    if (!res.ok) throw new Error('Bad response');
    const data = await res.json();
    const contacts = data.contacts || [];
    if (!contacts.length) {
      storedList.innerHTML =
        '<div class="muted">No stored profiles yet. Send a contact to create one.</div>';
      return;
    }
    storedList.innerHTML = contacts
      .map((c) => {
        const profilePath = `/contact/${encodeURIComponent(c.id)}`;
        return `
            <div class="stored-row">
              <div>
                <span class="stored-name">${escapeHtmlClient(c.name)}</span>
                <span class="stored-company">${escapeHtmlClient(c.company)}</span>
              </div>
              <div>
                <span class="stored-field-label">Email</span>
                <span class="stored-field">${escapeHtmlClient(c.email)}</span>
              </div>
              <div>
                <span class="stored-field-label">Phone</span>
                <span class="stored-field">${escapeHtmlClient(c.phone)}</span>
              </div>
              <div class="stored-actions">
                <a class="stored-link" href="${profilePath}" target="_blank" rel="noopener">Open profile</a>
                <button type="button" class="secondary-btn btn-compact stored-delete" data-stored-id="${escapeHtmlClient(c.id)}">Remove</button>
                <span class="stored-id" title="Profile id">${escapeHtmlClient(c.id)}</span>
                <span class="stored-date">${escapeHtmlClient(formatStoredDate(c.createdAt))}</span>
              </div>
            </div>
          `;
      })
      .join('');
  } catch {
    storedList.innerHTML = '<div class="muted">Could not load stored profiles.</div>';
  }
}

async function copyPreviewToClipboard() {
  try {
    await navigator.clipboard.writeText(buildPreviewMessage());
    result.className = 'status success';
    result.textContent = 'Preview copied to clipboard.';
  } catch {
    result.className = 'status error';
    result.textContent = 'Could not copy preview.';
  }
}

function randomUsPhone555() {
  const central = String(200 + Math.floor(Math.random() * 800)).padStart(3, '0');
  const line = String(1000 + Math.floor(Math.random() * 9000));
  return `555${central}${line}`;
}

function formatPhonePretty(digits10) {
  return `(${digits10.slice(0, 3)}) ${digits10.slice(3, 6)}-${digits10.slice(6)}`;
}

function pickDemo(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fillDemoData() {
  const first = pickDemo(DEMO_FIRST_NAMES);
  const last = pickDemo(DEMO_LAST_NAMES);
  let their10 = randomUsPhone555();
  let my10 = randomUsPhone555();
  let guard = 0;
  while (my10 === their10 && guard++ < 20) {
    my10 = randomUsPhone555();
  }

  const slug = `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '');
  const email = `${slug}${Math.floor(100 + Math.random() * 900)}@${pickDemo(DEMO_EMAIL_DOMAINS)}`;

  fields.name.value = `${first} ${last}`;
  fields.company.value = pickDemo(DEMO_COMPANIES);
  fields.email.value = email;
  fields.phone.value = formatPhonePretty(my10);
  fields.recipient.value = `+1${their10}`;
  renderPreview();
}

Object.values(fields).forEach((field) => {
  field.addEventListener('input', renderPreview);
  field.addEventListener('change', renderPreview);
});

copyButton.addEventListener('click', copyPreviewToClipboard);
fillDemoButton.addEventListener('click', fillDemoData);
changeOpeningButton.addEventListener('click', reshuffleOpeningLine);
if (refreshStoredButton) {
  refreshStoredButton.addEventListener('click', renderStoredContacts);
}

if (storedList) {
  storedList.addEventListener('click', async (e) => {
    const btn = e.target.closest('.stored-delete');
    if (!btn || !storedList.contains(btn)) return;
    const id = btn.getAttribute('data-stored-id');
    if (!id) return;
    btn.disabled = true;
    try {
      const res = await fetch(`/api/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      await renderStoredContacts();
    } catch {
      btn.disabled = false;
      alert('Could not remove profile.');
    }
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    recipient: fields.recipient.value.trim(),
    name: fields.name.value.trim(),
    company: fields.company.value.trim(),
    email: fields.email.value.trim(),
    phone: fields.phone.value.trim(),
    identity: document.getElementById('identity').value
  };

  result.className = 'status';
  result.textContent = 'Sending message...';
  submitButton.disabled = true;
  submitButton.textContent = 'Sending...';

  try {
    const response = await fetch('/send-contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.success) {
      result.className = 'status success';

      const safeTo = escapeHtmlClient(data.sentTo);
      const safeHref = escapeHtmlClient(data.link);
      result.innerHTML = `
                Message sent successfully to ${safeTo} ✅<br><br>
                <a href="${safeHref}" target="_blank" rel="noopener">Open profile</a>
            `;

      saveHistory({
        recipient: data.sentTo,
        preview: data.preview,
        link: data.link
      });
      renderStoredContacts();
    } else {
      result.className = 'status error';
      result.textContent =
        typeof data.error === 'string'
          ? data.error
          : JSON.stringify(data.error, null, 2);
    }
  } catch (error) {
    result.className = 'status error';
    result.textContent = error.message || 'Unexpected client error.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Send Contact';
  }
});

renderPreview();
renderHistory();
renderStoredContacts();
