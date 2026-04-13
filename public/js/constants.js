/** Romantic opening lines (preview + shuffle). */
const ROMANTIC_LINES = [
  'Thinking about you already 💭',
  'You made my day today 😊',
  'Can’t wait to see you again ❤️',
  'Still smiling from earlier 😌',
  'You’re kind of stuck in my head now 💫'
];

/** Classic-style poetic epigraphs (preview + shuffle). */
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

const IDENTITY_LABELS = {
  professional: 'Professional',
  casual: 'Casual',
  romantic: 'Romantic',
  poetic: 'Poetic',
  noir: 'Film noir',
  ceo_brief: 'CEO brief',
  travel_postcard: 'Postcard'
};

/** Rotating opening lines (preview + “Change opening line”). */
const CASUAL_OPENINGS = [
  'Hey! Here’s my contact info:',
  'Shooting this over — here’s how to reach me:',
  'In case you need me later:',
  'Saving my details here for you:',
  'Quick share — my contact details:',
  'Circle back anytime — here’s my info:',
  'Dropping this in your pocket for later:',
  'Keeping it simple — how to find me:'
];

const PROFESSIONAL_OPENINGS = [
  'Dear,\n\nI wanted to share my contact information:',
  'Good day,\n\nPlease find my contact details below:',
  'Hello,\n\nI am sharing my professional contact information:',
  'Dear colleague,\n\nHere are my details for your records:',
  'To whom it may concern,\n\nPlease retain the following contact information:',
  'Thank you for your time.\n\nMy contact details are as follows:',
  'I hope this message finds you well.\n\nBelow is my contact information:',
  'Following up as promised — please see my details below:'
];

const NOIR_OPENINGS = [
  'The city’s loud, but the line to me is quiet. When you’re ready:',
  'Rain on the glass, neon in the gutter — I leave a number where honest folk won’t look.',
  'Midnight doesn’t ask questions; it just connects calls. Here’s where yours finds me.',
  'The desk lamp hums. The alley waits. When you need answers, start with this:',
  'Case file’s thin; the trail leads here. Don’t mention my name — unless you mean it.',
  'Fog rolls in from the bay; my line stays open when the rest of the world goes dark.',
  'The rain typed Morse on the window; I typed back with something cleaner — my name:',
  'She said everyone vanishes after three rings. Not me — here’s how the line holds:'
];

const CEO_BRIEF_OPENINGS = [
  'Quick contact —',
  'Key details —',
  'As discussed — my coordinates:',
  'Executive summary — reach me at:',
  'Following up — contact card:',
  'Bottom line — how to reach me:',
  'Headline — where to find me:',
  'Action items include staying in touch — details:'
];

const TRAVEL_POSTCARD_OPENINGS = [
  'Greetings from wherever I’m working today.\n\nReach me at:',
  'Wish you were here (or at least on this thread).\n\nHere’s how to find me:',
  'Another time zone, same inbox — here’s my line:',
  'Postmarked from the road — catch me at:',
  'Somewhere between departures and deadlines — reach me here:',
  'The stamp is digital; the welcome is real — contact me at:',
  'A postcard wouldn’t fit the schedule — so here’s the essentials:',
  'Out of office, never out of reach — find me at:'
];

/**
 * Identities that use a random opening from a pool (all keys must have length ≥ 1).
 */
const OPENING_POOLS = {
  casual: CASUAL_OPENINGS,
  professional: PROFESSIONAL_OPENINGS,
  noir: NOIR_OPENINGS,
  ceo_brief: CEO_BRIEF_OPENINGS,
  travel_postcard: TRAVEL_POSTCARD_OPENINGS,
  romantic: ROMANTIC_LINES,
  poetic: CLASSIC_POETIC_OPENINGS
};

/** Pools for “Fill Demo Data” (555 numbers are conventional placeholders). */
const DEMO_FIRST_NAMES = [
  'Jordan',
  'Riley',
  'Morgan',
  'Casey',
  'Quinn',
  'Avery',
  'Skyler',
  'Emery',
  'Reese',
  'Dakota'
];

const DEMO_LAST_NAMES = [
  'Nguyen',
  'Patel',
  'Okonkwo',
  'Silva',
  'Nakamura',
  'Hansen',
  'Reyes',
  'Kowalski',
  'Brooks',
  'Martinez'
];

const DEMO_COMPANIES = [
  'Northwind Labs',
  'Brightline Studio',
  'Harbor Analytics',
  'Cedar & Co.',
  'Pixel Foundry',
  'Summit Robotics',
  'Blue Canoe Media',
  'Ironwood Design',
  'Relay Systems',
  'Kestrel Bio'
];

const DEMO_EMAIL_DOMAINS = [
  'example.com',
  'demo-mail.dev',
  'sample.inbox',
  'testbench.io'
];
