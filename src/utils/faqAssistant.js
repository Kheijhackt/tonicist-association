/**
 * Rule-based FAQ assistant for the /assistant screen.
 *
 * Retrieval over the site's own content (FAQs, About/staff, and the curated
 * ai-resources/ai-extra-context.txt). No LLM, no API key, no network: every
 * reply is verbatim text from those sources, or an honest refusal.
 *
 * Kept free of React and of the `?raw` import so it can be tested with plain
 * `node --test`. The caller passes the extra-context text in.
 */

// True function words only. Question words (what/when/how/can) are deliberately
// NOT stopped: they discriminate between FAQ titles, and BM25's IDF already
// discounts them because they appear in most titles.
const STOPWORDS = new Set(
  `a an the and or but if of to in on for with without is are was were be been being
   not no yes your yours our ours they them their there here at as by about
   will would can could shall may might must have has had do does did
   then than so such also just very really some any each all both few more most
   other another own same into out up down over under once ever never getting`
    .split(/\s+/)
    .filter(Boolean),
);

// Suffix stripping cannot reach irregular verbs that occur in the FAQs.
const IRREGULAR = {
  held: "hold",
  met: "meet",
  sat: "sit",
  got: "get",
  gone: "go",
  went: "go",
  made: "make",
  took: "take",
  sent: "send",
  told: "tell",
  bought: "buy",
  thought: "think",
};

// Domain phrases that act as near-perfect topic signals in this corpus.
const PHRASES = [
  "zoom meeting",
  "google form",
  "programme note",
  "time zone",
  "original sound",
  "sound test",
  "video recap",
  "chamber music",
  "recital",
  "performer",
  "audience",
  "certificate",
];

// Query-side expansion only, so the index stays cheap and predictable.
// Keys and values are ordinary dictionary words: both sides go through
// stem(normalize(...)) when the lookup is built, so they must be spellings that
// actually occur, not hand-guessed stems. A key like "prerequisit" never matches,
// because stem("prerequisite") is "prerequisite". Exported so the regression test can
// assert that invariant over every entry instead of trusting comments.
export const SYNONYMS = {
  join: ["member", "membership", "apply", "sign", "participate", "enter"],
  member: ["join", "membership", "tonicist"],
  prerequisite: ["join", "require", "need", "condition", "skill", "level"],
  skill: ["prerequisite", "level", "experience", "beginner", "shy", "learn", "good"],
  good: ["skill", "beginner", "prerequisite", "advanced"],
  need: ["prerequisite", "require", "must", "want", "able"],
  require: ["prerequisite", "need", "must"],
  fee: ["cost", "price", "payment", "charge", "money"],
  cost: ["fee", "price", "payment", "charge"],
  price: ["fee", "cost", "payment"],
  perform: ["performance", "show", "play", "stage", "recital"],
  video: ["recap", "recording", "clip", "footage"],
  recap: ["video", "recording"],
  cert: ["certificate", "diploma"],
  certificate: ["cert", "diploma"],
  absent: ["miss", "skip", "late", "unable", "cannot"],
  miss: ["absent", "skip", "late", "unable", "watch", "recap"],
  watch: ["recap", "video", "recording", "attend", "join"],
  camera: ["mic", "mute", "face", "show", "switch"],
  mic: ["camera", "mute", "sound", "microphone", "original"],
  timezone: ["utc", "zone", "country", "adjust", "clock"],
  zone: ["timezone", "utc", "country", "clock", "time"],
  utc: ["timezone", "zone", "clock", "country"],
  submission: ["submit", "form", "fill", "google"],
  submit: ["submission", "form", "fill", "google"],
  sign: ["signup", "submit", "form", "join", "member"],
  schedule: ["when", "hold", "usually", "date", "time"],
  feedback: ["comment", "mark", "note", "remark"],
  volunteer: ["admin", "staff", "team", "run", "help"],
  help: ["volunteer", "admin", "assist", "support"],
  sponsor: ["donation", "donate", "support", "fund"],
  donation: ["sponsor", "support", "fund"],
  donate: ["sponsor", "support", "fund"],
  found: ["start", "create", "establish", "lam"],
  founder: ["start", "create", "establish", "lam"],
  beginner: ["shy", "new", "start", "learn", "skill"],
  instrument: ["piano", "violin", "orchestra", "chamber"],
  refund: ["cancel", "withdraw", "change", "drop"],
  invite: ["guest", "family", "friend", "audience"],
  fill: ["submit", "submission", "complete"],
  delete: ["lose", "lost", "again", "replace", "receive"],
  again: ["delete", "lost", "replace", "receive"],

  // Visitors describe their own situation, not the FAQ heading, so the everyday
  // word has to reach the vocabulary the answers actually use.
  start: ["begin", "newbie", "beginner", "prerequisite", "join", "prepare"],
  begin: ["start", "newbie", "beginner", "prerequisite", "join"],
  newbie: ["beginner", "new", "shy", "prerequisite", "join", "start"],
  nervous: ["shy", "beginner", "camera", "perform"],
  gear: ["device", "software", "equipment", "prepare", "microphone"],
  equipment: ["gear", "device", "software", "prepare"],
  microphone: ["mic", "sound", "audio", "original", "gear"],
  criteria: ["prerequisite", "condition", "require", "join", "need"],
  condition: ["prerequisite", "criteria", "require", "join"],
  limit: ["long", "duration", "minutes", "perform"],
  duration: ["long", "limit", "minutes", "perform"],
  compress: ["sound", "audio", "quality", "original", "mic"],
  audio: ["sound", "original", "mic", "mute", "quality"],
  wifi: ["internet", "connection", "poor", "sound", "quality"],
  internet: ["wifi", "connection", "poor", "sound"],
  critique: ["feedback", "comment", "mark", "advanced", "pianist"],
  share: ["forward", "post", "social", "recording", "video"],
  song: ["piece", "perform", "repertoire", "music"],
  piece: ["song", "perform", "repertoire"],
  description: ["introduction", "write", "brief", "form"],
  introduction: ["description", "write", "brief", "piece"],
  meet: ["perform", "schedule", "hold", "usually", "monthly"],
  concert: ["perform", "schedule", "hold", "usually", "meet", "monthly"],
  signup: ["submit", "form", "join", "google"],
  allow: ["okay", "prerequisite", "join", "member", "permitted"],
  longer: ["cannot", "unable", "absent", "perform", "stop"],
  parent: ["family", "invite", "guest", "watch", "audience"],
};

// Idioms mean more than their words: "get started" is about the prerequisites even
// though neither word appears in that FAQ. Matched on the whole normalized query,
// then the topic vocabulary is added at full weight rather than synonym weight.
const CONCEPT_PHRASES = [
  ["get started", ["prerequisite", "join", "prepare", "member"]],
  ["getting started", ["prerequisite", "join", "prepare", "member"]],
  ["start out", ["prerequisite", "join", "beginner"]],
  ["to begin", ["prerequisite", "join", "beginner", "prepare"]],
  ["sign up", ["submit", "form", "google", "join"]],
  ["signed up", ["submit", "form", "google"]],
  ["signing up", ["submit", "form", "google"]],
  ["help out", ["volunteer", "admin", "staff"]],
  ["time limit", ["long", "minutes", "perform"]],
  ["accept donation", ["sponsor"]],
  ["make a donation", ["sponsor"]],
  ["join the group", ["prerequisite", "member", "apply"]],
  ["become a member", ["prerequisite", "join", "apply"]],
  ["nervous about", ["shy", "beginner", "perform"]],
  ["sound quality", ["original", "mic", "mute", "internet"]],
];

// Phrases that never legitimately occur in this corpus, so a query containing one
// is refused before retrieval runs at all.
const OUT_OF_DOMAIN = [
  "write me",
  "write a poem",
  "write a story",
  "write an essay",
  "write code",
  "write a function",
  "translate",
  "in french",
  "in spanish",
  "in japanese",
  "capital of",
  "what is the weather",
  "todays date",
  "what is the meaning of life",
  "solve for",
  "python",
  "javascript",
  "leetcod",
];

// Domain-adjacent words that DO appear in real FAQ titles — "How to calculate the
// Zoom Meeting time" and "...a talk such as practice techniques, music theory etc."
// — so they only refuse when retrieval finds no strong match. Refusing a question
// the FAQs actually answer is worse than a weak answer.
const OUT_OF_DOMAIN_WEAK = [
  "calculate",
  "music theory",
  "chord progression",
  "poem",
  "essay",
  "equation",
];

const ANAPHORA = [
  "it",
  "that",
  "this",
  "these",
  "those",
  "again",
  "also",
  "about",
  "instead",
  "else",
  "then",
];

const GREETINGS = ["hi", "hello", "hey", "good morning", "good evening", "salamat", "thanks", "thank"];

// Negation matters in this corpus: "didn't submit the form" and "submitted but
// can't perform" share almost every word, so the word a negation attaches to is
// the only thing that tells them apart.
const NEGATIONS = [
  "not",
  "no",
  "none",
  "never",
  "without",
  "cannot",
  "cant",
  "dont",
  "didnt",
  "doesnt",
  "isnt",
  "arent",
  "wasnt",
  "wont",
  "missed",
  "missing",
  "forgot",
  "forgotten",
  "failed",
];

/** Short words a negation skips over to reach the word it actually governs. */
const NEGATION_FILLERS = new Set(["to", "the", "a", "an", "my", "our", "his", "her", "and", "but", "that", "this"]);

/** Stems of the words each negation in a string attaches to. */
function negationFollowers(normalized) {
  const words = String(normalized).split(" ");
  const out = new Set();
  words.forEach((word, i) => {
    if (!NEGATIONS.includes(word)) return;
    // "forgot to submit" and "missed the deadline" negate the next content word,
    // not the filler in between, so the scope reaches one word past it.
    for (let j = i + 1; j <= i + 2 && j < words.length; j += 1) {
      const next = words[j];
      if (!next || next.length <= 2 || NEGATIONS.includes(next) || NEGATION_FILLERS.has(next)) {
        continue;
      }
      out.add(stem(next));
      break;
    }
  });
  return out;
}

// Phrasings that ask about the assistant itself. Bare "help" is only a capability
// question when it is the whole message: "i would like to help out" is volunteering.
const CAPABILITY = [
  "who are you",
  "what can you do",
  "what do you know",
  "what are you",
  "what can i ask",
  "can you help",
  "help me",
  "how do i use you",
];

// Confidence thresholds, calibrated against the live FAQ corpus
// (see tests/faq-assistant.test.mjs for the observed score spread).
const NOISE_SCORE = 4; // below this: nothing relevant at all
const WEAK_SCORE = 9; // below this: partial evidence, hedge and offer chips
const TIE_RATIO = 0.98; // a near-exact second match is genuinely ambiguous
// Evidence quality outranks a narrow score lead: a candidate needs this many more
// distinctively matched terms, and to sit within this fraction of the leader's score.
const TIE_BACKING_MARGIN = 2;
const BACKING_TIE_BAND = 0.9;
const CHIP_MIN_SCORE = 2;
const CHIP_COUNT = 4;
const CARRY_WEIGHT = 0.6;
const CARRY_MAX_TURNS = 3;
const TITLE_WEIGHT = 6;
const BODY_WEIGHT = 1;
// A term is "informative" when it appears in at most this share of entries, so a
// match resting only on ubiquitous words (what, how, zoom, perform) never counts
// as confident. Calibrated on the live corpus: 0.12 was too tight and dropped
// legitimate mid-frequency words like "volunteer".
const INFORMATIVE_DF = 0.25;
// Question words help BM25 rank titles against each other, but a match resting on
// "who" or "what" alone is not evidence the corpus knows the answer: "who won the
// world cup" scores decently against "Who decides the schedule" on "who" only.
const INTERROGATIVES = new Set(["who", "what", "when", "where", "why", "how", "which", "whose", "whom"]);
// Grammar, not topic: these sit in most FAQ titles ("What should I do...", "what do
// I need...", "I just started..."), so they separate candidates in BM25 but cannot
// on their own prove the corpus answers the question. Without this gate "what
// should i need to get started" reads as strong support for the sound-test FAQ.
const LOW_SIGNAL = new Set(
  `should would like want wish plan intend try need get have has make made do does did
   go goes take took give gave say said tell told ask asked use used know known also
   still okay ok fine alright possible thing things way lot bit much maybe always
   anyway though even else upon really quite rather simply exactly normally generally`
    .split(/\s+/)
    .filter(Boolean),
);

export const REFUSALS = [
  "I don't remember anything about that.",
  "That isn't part of what I know about the Tonicist Association.",
  "I'm not sure — I don't have that in my notes.",
  "That's not in the FAQs or notes I was given.",
];

const TIED_TEXT = "I'm not sure which one you mean — is it one of these?";
const PARTIAL_TEXT = "I don't have a clear answer for that. The closest I have is these:";

const WELCOME_TEXT =
  "Hello! I'm the assistant for the Tonicist Association. Ask me about joining, the monthly Zoom performance, the Google Form, programme notes, certificates, or video recaps.";

const CAPABILITY_TEXT =
  "I only know what is written in the Tonicist Association FAQs and notes: the group itself, joining and prerequisites, the Zoom performance flow, the Google Form, programme notes, certificates, video recaps, and time zones. I can't answer general music theory or other outside topics.";

/** Normalize to a lowercase, punctuation-free, whitespace-collapsed string. */
export function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‘’‛ʼ""''`]/g, "")
    .replace(/[-–—_/\\]/g, " ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strip common plural/verb suffixes. Short words are left alone. */
export function stem(word) {
  if (IRREGULAR[word]) return IRREGULAR[word];
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
  // Only strip "es" after a sibilant; "certificates" must become "certificate",
  // not "certificat".
  if (/(?:ss|sh|ch|x|z|o)es$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/** Raw and stemmed forms are both emitted so either side of a lookup matches. */
export function tokenize(text) {
  const out = new Set();
  for (const raw of normalize(text).split(" ")) {
    if (!raw || raw.length < 3 || STOPWORDS.has(raw)) continue;
    out.add(raw);
    out.add(stem(raw));
  }
  return [...out];
}

function countTerms(tokens) {
  const tf = Object.create(null);
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
  return tf;
}

/** One "## " block = one memory. Sub-40-char blocks merge into the previous one. */
export function chunkExtraContext(text) {
  const blocks = String(text ?? "")
    .split(/^##\s+/m)
    .slice(1);

  const chunks = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    const title = lines.shift().trim();
    const body = lines.join("\n").replace(/^#\s.*$/gm, "").trim();
    if (!title || !body) continue;

    if (body.length < 40 && chunks.length) {
      chunks[chunks.length - 1].body += ` ${body}`;
      continue;
    }
    chunks.push({ id: `note:${chunks.length}`, kind: "note", title, body });
  }
  return chunks;
}

/** Turn the gist's About section into retrievable memories. */
export function buildAboutChunks(about) {
  if (!about) return [];
  const chunks = [];

  const paragraphs = String(about.description ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 40);

  for (const body of paragraphs) {
    const firstLine = body.split("\n")[0].trim();
    const title = (firstLine.length > 70 ? `${firstLine.slice(0, 70)}…` : firstLine) || "About Tonicist";
    chunks.push({ id: `about:${chunks.length}`, kind: "about", title, body });
  }

  const staff = Array.isArray(about.staff) ? about.staff.filter((s) => s && s.name) : [];
  if (staff.length) {
    chunks.push({
      id: `about:team`,
      kind: "about",
      title: "Who runs the Tonicist Association? Team, founder and roles",
      body: staff.map((s) => `${s.name}${s.role ? ` — ${s.role}` : ""}`).join("\n"),
    });
  }
  return chunks;
}

/** Single unified corpus: FAQs + About + curated notes. */
export function buildEntries({ faqItems, about, extraContextText }) {
  const faqs = (Array.isArray(faqItems) ? faqItems : [])
    .map((item, i) => ({
      id: `faq:${i}`,
      kind: "faq",
      title: item.question,
      body: item.answer,
      pdfPath: item.pdfPath || "",
    }))
    .filter((e) => e.title && e.body);

  return [...faqs, ...buildAboutChunks(about), ...chunkExtraContext(extraContextText)];
}

const K1 = 1.5;
const B = 0.75;

export function buildIndex(entries) {
  const docs = entries.map((entry, i) => {
    const titleTokens = tokenize(entry.title);
    const bodyTokens = tokenize(`${entry.body} ${entry.title}`);
    return {
      i,
      titleTf: countTerms(titleTokens),
      bodyTf: countTerms(bodyTokens),
      titleLen: titleTokens.length,
      bodyLen: bodyTokens.length,
      titleHay: ` ${normalize(entry.title)} `,
      bodyHay: ` ${normalize(entry.body)} `,
      titleNeg: negationFollowers(normalize(entry.title)),
    };
  });

  const df = Object.create(null);
  for (const d of docs) {
    for (const t of new Set([...Object.keys(d.titleTf), ...Object.keys(d.bodyTf)])) {
      df[t] = (df[t] || 0) + 1;
    }
  }

  const mean = (key) => (docs.length ? docs.reduce((s, d) => s + d[key], 0) / docs.length : 1);
  return { entries, docs, df, avgTitle: mean("titleLen"), avgBody: mean("bodyLen") };
}

const SYNONYM_LOOKUP = new Map(
  Object.entries(SYNONYMS).flatMap(([key, values]) => {
    const expanded = values.map((v) => stem(normalize(v)));
    return [
      [key, expanded],
      [stem(key), expanded],
    ];
  }),
);

/**
 * Expanded terms break ties rather than dominate, so they score at half weight:
 * "volunteer" alone should not let a staff roster outrank the "Can I be the
 * volunteer?" FAQ that matched the word directly.
 */
const SYNONYM_WEIGHT = 0.5;

// An idiom is a deliberate topic statement rather than one loose word, so its
// cluster terms outweigh a plain synonym: "get started" should be able to beat the
// FAQ that merely contains the word "need".
const CONCEPT_WEIGHT = 1.5;

// Costs more than the +8 adjacency bonus, because the contradictory entry is the
// one a keyword-only ranking would otherwise answer with.
const NEGATION_CONTRADICTION = 18;

function expandQuery(tokens, queryHay) {
  const weighted = new Map();
  const add = (term, weight) => weighted.set(term, Math.max(weighted.get(term) || 0, weight));

  for (const t of tokens) add(t, 1);
  for (const [phrase, terms] of CONCEPT_PHRASES) {
    if (!queryHay.includes(` ${phrase}`)) continue;
    for (const term of terms) add(stem(normalize(term)), CONCEPT_WEIGHT);
  }
  for (const t of tokens) {
    for (const syn of SYNONYM_LOOKUP.get(t) || SYNONYM_LOOKUP.get(stem(t)) || []) {
      if (!weighted.has(syn)) add(syn, SYNONYM_WEIGHT);
    }
  }
  return [...weighted].filter(([t]) => t && t.length > 2 && !STOPWORDS.has(t));
}

function bm25(tf, len, avg, idf) {
  const termFreq = tf || 0;
  if (!termFreq) return 0;
  return (idf * (termFreq * (K1 + 1))) / (termFreq + K1 * (1 - B + (B * len) / (avg || 1)));
}

/**
 * Rank the corpus for a query. `lastTopic` biases thin follow-ups
 * ("and what about the camera?") toward the previously answered entry.
 */
export function retrieve(index, query, options = {}) {
  const { lastTopic = null, turn = 0 } = options;
  const rawTokens = tokenize(query);
  if (!rawTokens.length) return { hits: [], thin: true };

  const queryHay = ` ${normalize(query)} `;
  const queryNeg = new Set(
    [...negationFollowers(normalize(query))].flatMap((f) => [f, ...(SYNONYM_LOOKUP.get(f) || [])]),
  );
  const isThin = rawTokens.filter((t) => !SYNONYM_LOOKUP.get(t)).length <= 2 || containsAny(queryHay, ANAPHORA);

  const termWeights = expandQuery(rawTokens, queryHay);
  const terms = termWeights.map(([t]) => t);
  // Terms the query states affirmatively, ie. never reached through a negation.
  const queryAffirm = new Set(terms.filter((t) => !queryNeg.has(t)));
  const informative = new Set(
    terms.filter(
      (t) =>
        !INTERROGATIVES.has(t) &&
        !LOW_SIGNAL.has(t) &&
        (index.df[t] || 0) / Math.max(index.docs.length, 1) <= INFORMATIVE_DF,
    ),
  );

  const carriedTerms =
    isThin && lastTopic && turn - lastTopic.turn <= CARRY_MAX_TURNS ? lastTopic.terms : [];
  const carrySet = new Set(carriedTerms);

  const relatedIds = lastTopic ? neighborIds(index, lastTopic.index) : null;

  const scored = index.docs.map((doc) => {
    let score = 0;
    let carried = 0;
    let matchedInformative = 0;
    for (const [term, weight] of termWeights) {
      const inDocs = index.df[term] || 0;
      if (!inDocs) continue;
      if (!doc.titleTf[term] && !doc.bodyTf[term]) continue;
      const idf = Math.log(1 + (index.docs.length - inDocs + 0.5) / (inDocs + 0.5));
      let contribution =
        bm25(doc.titleTf[term], doc.titleLen, index.avgTitle, idf) * TITLE_WEIGHT +
        bm25(doc.bodyTf[term], doc.bodyLen, index.avgBody, idf) * BODY_WEIGHT;
      contribution *= weight;
      if (carrySet.has(term)) {
        contribution *= CARRY_WEIGHT;
        carried += 1;
      }
      score += contribution;
      // Expanded terms count as evidence too: for a colloquial query the synonym
      // cluster is the only bridge to the corpus, and the DF gate still filters
      // out ubiquitous words.
      if (informative.has(term)) matchedInformative += 1;
    }

    if (carried && relatedIds && !relatedIds.has(doc.i)) score *= 0.5;

    for (const phrase of PHRASES) {
      if (queryHay.includes(` ${phrase}`) && (doc.titleHay.includes(phrase) || doc.bodyHay.includes(phrase))) {
        score += doc.titleHay.includes(phrase) ? 6 : 3;
      }
    }
    if (rawTokens.length >= 2 && doc.titleHay.includes(normalize(query))) score += 6;
    if (queryNeg.size) {
      if ([...queryNeg].some((t) => doc.titleNeg.has(t))) score += 8;
      else if (doc.titleNeg.size) score -= 4;
    }
    // Opposite polarity on a distinctive word: the query says the form was signed
    // up for, the FAQ title assumes it never was. Both share the form vocabulary,
    // so only the negation attached to the title separates them.
    const contradicted = [...doc.titleNeg].filter((t) => queryAffirm.has(t) && informative.has(t));
    if (contradicted.length) score -= NEGATION_CONTRADICTION * contradicted.length;

    return { i: doc.i, score, informative: matchedInformative };
  });

  const hits = scored
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);

  // Ranking is by score, but evidence quality decides who leads. A hit matched only
  // by ubiquitous words ("how", "do", "zoom") never leads the backed ones, and
  // inside a narrow score band the FAQ matched by more distinctive words takes the
  // top slot: "what should i need to get started" reaches the prerequisites entry
  // instead of the equipment entry it narrowly outscored on the shared "need".
  const lead = hits[0];
  const promoteAt = lead
    ? lead.informative
      ? hits.findIndex(
          (h) => h.informative >= lead.informative + TIE_BACKING_MARGIN && h.score >= lead.score * BACKING_TIE_BAND,
        )
      : hits.findIndex((h) => h.informative)
    : -1;
  if (promoteAt > 0) hits.unshift(...hits.splice(promoteAt, 1));

  return { hits, thin: isThin };
}

function neighborIds(index, anchorIndex) {
  const anchor = index.docs[anchorIndex];
  if (!anchor) return null;
  const anchorTerms = new Set([...Object.keys(anchor.titleTf), ...Object.keys(anchor.bodyTf)]);
  const ids = new Set([anchorIndex]);
  for (const doc of index.docs) {
    if (doc.i === anchorIndex) continue;
    const shared = Object.keys(doc.titleTf).filter((t) => anchorTerms.has(t)).length;
    if (shared >= 2) ids.add(doc.i);
  }
  return ids;
}

function containsAny(hay, needles) {
  return needles.some((n) => hay.includes(` ${n} `));
}

export function outOfDomain(query) {
  const hay = ` ${normalize(query)} `;
  return ARITHMETIC.test(hay) || OUT_OF_DOMAIN.some((p) => hay.includes(p));
}

// An operand-operator-operand shape is an arithmetic request however it is worded,
// and "18 times 4" otherwise matches the "How to calculate the Zoom meeting time"
// FAQ through the shared words "calculate" and "times" -> "time".
const ARITHMETIC = /[0-9]+ *(?:[+\-*/^%=]|\b(?:x|times|plus|minus|divided|multiplied|percent|squared|cubed)\b)/;

/** Words that only refuse a query when the corpus cannot strongly back it up. */
export function outOfDomainWeakEvidence(query) {
  const hay = ` ${normalize(query)} `;
  return OUT_OF_DOMAIN_WEAK.some((p) => hay.includes(p));
}

export function classifyIntent(query) {
  const normalized = normalize(query);
  const hay = ` ${normalized} `;
  if (!normalized) return "empty";
  if (containsAny(hay, GREETINGS) && tokenize(query).length <= 3) return "greeting";
  if (normalized === "help" || normalized === "assistance") return "capability";
  if (containsAny(hay, CAPABILITY)) return "capability";
  return "question";
}

/** Decide how confidently the corpus can answer. */
export function decide(hits) {
  if (!hits.length || hits[0].score < NOISE_SCORE) return "none";
  const [top, second] = hits;
  if (top.score < WEAK_SCORE || !top.informative) return "partial";
  // A close score only counts as a tie while both candidates are comparably
  // supported: several distinctive matches outweigh one generic word collision.
  if (
    second &&
    second.informative &&
    second.score >= top.score * TIE_RATIO &&
    top.informative - second.informative < TIE_BACKING_MARGIN
  ) {
    return "tied";
  }
  return "high";
}

const SOURCE_LABELS = {
  faq: "From the FAQs",
  about: "From the About page",
  note: "From our notes",
};

function chipList(entries, hits, limit = CHIP_COUNT) {
  return hits
    .filter((h) => h.score >= CHIP_MIN_SCORE)
    .slice(0, limit)
    .map((h) => ({ id: entries[h.i].id, index: h.i, label: entries[h.i].title }));
}

/** Build the assistant turn: reply text, source label, and follow-up chips. */
export function composeReply(index, query, options = {}) {
  const { lastTopic = null, turn = 0 } = options;
  const entries = index.entries;
  const intent = classifyIntent(query);

  // Checked before the greeting: "translate hello into french" must refuse
  // rather than be welcomed, because "hello" alone looks like a greeting.
  if (outOfDomain(query)) {
    return {
      kind: "refusal",
      text: REFUSALS[turn % REFUSALS.length],
      sourceLabel: "",
      chips: [],
      topic: null,
    };
  }
  if (intent === "greeting") {
    return { kind: "greeting", text: WELCOME_TEXT, sourceLabel: "", chips: [], topic: null };
  }
  if (intent === "capability") {
    return { kind: "capability", text: CAPABILITY_TEXT, sourceLabel: "", chips: [], topic: null };
  }

  const { hits, thin } = retrieve(index, query, { lastTopic, turn });
  const decision = decide(hits);

  // "how to calculate the zoom meeting time" and "calculate 18 times 4" share the
  // word "calculate", which is a real FAQ title word here. Only the query with a
  // second informative match is genuinely about that FAQ.
  if (outOfDomainWeakEvidence(query) && (decision !== "high" || hits[0].informative < 2)) {
    return {
      kind: "refusal",
      text: REFUSALS[turn % REFUSALS.length],
      sourceLabel: "",
      chips: [],
      topic: null,
      staleTopic: true,
    };
  }

  if (decision === "none") {
    return {
      kind: "refusal",
      text: REFUSALS[turn % REFUSALS.length],
      sourceLabel: "",
      chips: chipList(entries, hits.slice(1)),
      topic: null,
      staleTopic: true,
    };
  }

  if (decision === "partial") {
    return {
      kind: "partial",
      text: PARTIAL_TEXT,
      sourceLabel: "",
      chips: chipList(entries, hits),
      topic: null,
    };
  }

  if (decision === "tied") {
    return {
      kind: "tied",
      text: TIED_TEXT,
      sourceLabel: "",
      chips: chipList(entries, hits),
      topic: null,
    };
  }

  const winner = hits[0];
  const entry = entries[winner.i];
  const chips = chipList(
    entries,
    hits.filter((h) => h.i !== winner.i),
    CHIP_COUNT,
  );

  return {
    kind: "answer",
    title: entry.title,
    text: entry.body,
    pdfPath: entry.pdfPath || "",
    sourceLabel: SOURCE_LABELS[entry.kind] || "From our notes",
    chips,
    topic: { index: winner.i, id: entry.id, terms: tokenize(`${entry.title} ${entry.body}`).slice(0, 12), turn },
    thin,
  };
}
