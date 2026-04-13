const express = require('express');
const dotenv = require('dotenv');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

/** Persisted contact cards for /contact/:id (JSON on disk). */
const CONTACTS_FILE = path.join(__dirname, 'data', 'contacts.json');

function loadContacts() {
  try {
    const raw = fs.readFileSync(CONTACTS_FILE, 'utf8');
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

function persistContacts(store) {
  fs.mkdirSync(path.dirname(CONTACTS_FILE), { recursive: true });
  fs.writeFileSync(CONTACTS_FILE, JSON.stringify(store, null, 2), 'utf8');
}

const contactStore = loadContacts();

/** Log inbound requests — if nothing prints when your phone loads the page, traffic is not reaching this PC (firewall or Wi‑Fi isolation). */
app.use((req, res, next) => {
  const from = req.socket.remoteAddress || req.ip || '?';
  console.log(`[req] ${req.method} ${req.url} ← ${from}`);
  next();
});

app.use(express.static('public'));
app.use(express.json());

function generateId() {
  return crypto.randomBytes(4).toString('hex');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizePhone(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11) return `+${digits}`;
  if (value.startsWith('+')) return value;
  return null;
}

/** Original epigraphs in a classic English register (matches client preview pool). */
const CLASSIC_POETIC_OPENINGS = [
  'Should fate or friendship bid thee seek me out,\nI leave these tokens, plain, without a doubt.',
  'The road is long; the hour is late;\nYet here my name, my door, my written fate.',
  'No gilded verse, no monument of stone—\nOnly this thread to lead thee to mine own.',
  'As winter yields to crocus in the thaw,\nMay this fair script deliver word and law.',
  'Fair reader, if thy errand be to find\nThe hand that penned these lines, read, and be kind.',
  'Upon this leaf, where modest ink hath dried,\nI set the path by which we may abide.',
  'What letter flies, what silent bell is rung—\nName, house of trade, and where my voice is hung.',
  'Brief as a bell cast outward on the lake—\nYet loud enough to cleave the quiet’s wake.',
  'Not riddling sphinx nor laurel-heavy ode—\nBut mortal speech, to bear thee safe abode.',
  'When winds are still and candles burn to dust,\nThese figures hold the measure of my trust.',
  'O friend, let not thy purpose stray or roam—\nThese marks shall guide thy missive safely home.',
  'The ink is pale; the heart behind it true—\nName, hall, and number, writ alike for you.',
  'If aught should cross thy mind to call me near,\nThe compass of my days is written here.',
  'So runs the verse, though time hath turned its page—\nYet still these lines thy messenger engage.'
];

const IDENTITY_TONE_HINTS = {
  professional: 'Polite, formal business correspondence.',
  casual: 'Friendly and relaxed, like a quick note to someone you know.',
  romantic: 'Warm and affectionate; sincere, never crude.',
  poetic:
    'Classical English poetry: sonnet-era or Romantic-lyric tone. Open with a brief original couplet or quatrain (do not quote famous poems), then an em dash or rule, then list name, company, email, phone plainly. No slang.',
  noir: '1940s detective narrator: dry, cinematic, slightly witty.',
  ceo_brief: 'Crisp executive voice: confident, scannable, efficient.',
  travel_postcard: 'Cheerful postcard from the road; warm, wanderlust-adjacent.'
};

function fallbackContactMessage(identity, name, company, email, phone) {
  if (identity === 'poetic') {
    const epigraph =
      CLASSIC_POETIC_OPENINGS[Math.floor(Math.random() * CLASSIC_POETIC_OPENINGS.length)];
    return `${epigraph}\n\n—\n\n${name}\n${company}\n${email}\n${phone}`;
  }

  const templates = {
    casual: `Hey! Here’s my contact info:\n\n${name}\n${company}\n${email}\n${phone}`,
    romantic: `Thinking of you — here’s how to reach me:\n\n${name}\n${company}\n${email}\n${phone}`,
    noir: `When you’re ready, the line to me is open:\n\n${name}\n${company}\n${email}\n${phone}`,
    ceo_brief: `Quick contact —\n\n• Name: ${name}\n• Org: ${company}\n• Email: ${email}\n• Phone: ${phone}`,
    travel_postcard: `Greetings from the road.\n\n${name} — ${company}\n${email}\n${phone}`,
    professional: `Dear,\n\nI wanted to share my contact information:\n\nName: ${name}\nCompany: ${company}\nEmail: ${email}\nPhone: ${phone}`
  };
  return templates[identity] || templates.professional;
}

/**
 * 🔥 AI message generator
 */
async function generateAIMessage({ identity, name, company, email, phone }) {

  const toneHint = IDENTITY_TONE_HINTS[identity] || IDENTITY_TONE_HINTS.professional;

  if (!process.env.OPENAI_API_KEY) {
    return fallbackContactMessage(identity, name, company, email, phone);
  }

  const prompt = `
Generate a short message sharing contact info.

Voice / tone: ${toneHint}
(Identity key for reference: ${identity})

Include:
- Name: ${name}
- Company: ${company}
- Email: ${email}
- Phone: ${phone}

Rules:
- Keep it under 6 lines unless the voice truly needs one more
- Match the voice exactly; stay natural
- Do not add explanations about the format—just the message
`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    })
  });

  const data = await response.json();

  return data.choices?.[0]?.message?.content || "Message generation failed.";
}

/**
 * List persisted contact cards (newest first) for the dashboard UI.
 */
app.get('/api/contacts', (req, res) => {
  const list = Object.entries(contactStore).map(([id, c]) => ({
    id,
    name: c.name,
    company: c.company,
    email: c.email,
    phone: c.phone,
    createdAt: c.createdAt ?? null
  }));
  list.sort((a, b) => {
    const ta = a.createdAt ?? 0;
    const tb = b.createdAt ?? 0;
    if (tb !== ta) return tb - ta;
    return a.id < b.id ? 1 : -1;
  });
  res.json({ contacts: list });
});

app.delete('/api/contacts/:id', (req, res) => {
  const id = req.params.id;
  if (!contactStore[id]) {
    return res.status(404).json({ success: false, error: 'Not found' });
  }
  delete contactStore[id];
  persistContacts(contactStore);
  res.json({ success: true });
});

/**
 * contact page
 */
app.get('/contact/:id', (req, res) => {
  const c = contactStore[req.params.id];
  if (!c) return res.send("Not found");

  res.send(`
  <html>
    <head>
      <style>
        body { background:#020617; color:white; display:flex; align-items:center; justify-content:center; height:100vh; font-family:Arial;}
        .card { background:#1e293b; padding:40px; border-radius:20px; text-align:center;}
      </style>
    </head>
    <body>
      <div class="card">
        <h1>${escapeHtml(c.name)}</h1>
        <p>${escapeHtml(c.company)}</p>
        <p>${escapeHtml(c.email)}</p>
        <p>${escapeHtml(c.phone)}</p>
      </div>
    </body>
  </html>
  `);
});

/**
 * main send route
 */
app.post('/send-contact', async (req, res) => {
  try {
    const { recipient, name, company, email, phone, identity } = req.body;

    const r = normalizePhone(recipient);
    const p = normalizePhone(phone);

    if (!r || !p) {
      return res.json({ success: false, error: "Invalid phone" });
    }

    const id = generateId();
    contactStore[id] = {
      name,
      company,
      email,
      phone: p,
      createdAt: Date.now()
    };
    persistContacts(contactStore);

    const baseUrl = (process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`).replace(
      /\/$/,
      ''
    );
    const link = `${baseUrl}/contact/${id}`;

    // 🔥 AI generate
    const aiText = await generateAIMessage({
      identity,
      name,
      company,
      email,
      phone: p
    });

    const messageText = `${aiText}

View full profile:
${link}`;

    // send to Linq
    await fetch('https://api.linqapp.com/api/partner/v3/chats', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.LINQ_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.LINQ_FROM_NUMBER,
        to: [r],
        message: {
          parts: [{ type: 'text', value: messageText }]
        }
      })
    });

    res.json({
      success: true,
      preview: messageText,
      link,
      sentTo: r
    });

  } catch (e) {
    res.json({ success: false, error: e.message });
  }
});

function getLanIPv4Addresses() {
  const nets = os.networkInterfaces();
  const out = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      const v4 = net.family === 'IPv4' || net.family === 4;
      if (v4 && !net.internal) out.push(net.address);
    }
  }
  return out;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Running on http://localhost:${PORT}`);
  const lan = getLanIPv4Addresses();
  if (lan.length) {
    console.log(
      'Phones on the same Wi‑Fi cannot use localhost. Use your PC LAN URL in PUBLIC_BASE_URL, e.g.:'
    );
    lan.forEach((ip) => console.log(`  http://${ip}:${PORT}`));
  }
  console.log(
    'For SMS links that work off Wi‑Fi, use a tunnel (ngrok, etc.) and set PUBLIC_BASE_URL to that https URL.'
  );
});