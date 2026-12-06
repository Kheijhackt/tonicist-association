import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  buildAboutChunks,
  buildEntries,
  buildIndex,
  chunkExtraContext,
  classifyIntent,
  composeReply,
  decide,
  normalize,
  outOfDomain,
  outOfDomainWeakEvidence,
  retrieve,
  stem,
  tokenize,
} from "../src/utils/faqAssistant.js";

// A small FAQ-shaped corpus kept in the test on purpose: the real content lives
// in the Gist and changes through /admin, so the fixtures must not mirror it.
// These entries exist to pin the *mechanisms* down: negation adjacency, the
// informative-term gate, domain phrases, synonym expansion and tie detection.
const FAQ_ITEMS = [
  {
    question: "What are the prerequisites to join our group?",
    answer: "You should be able to play a short piece and be comfortable on Zoom.",
  },
  {
    question: "Can I perform if I didn't submit the Google form?",
    answer: "No, the Google form must be submitted before the Zoom meeting.",
  },
  {
    question: "If I cannot perform but I have submitted the Google form, what will happen?",
    answer: "Tell a volunteer in advance so the programme note can be updated.",
  },
  {
    question: "Can I switch off the camera or choose not showing my face during the Zoom meeting?",
    answer: "Yes, the camera is optional during the Zoom meeting.",
  },
  {
    question: "What should performers do before and during Zoom meeting?",
    answer: "Do a sound test and enable original sound for musicians.",
  },
  {
    question: "How long can I perform?",
    answer: "Each performer gets a few minutes in the programme note.",
  },
  {
    question: "I accidentally deleted my certificate, is it possible to receive it again?",
    answer: "Yes, ask a volunteer and the certificate will be re-sent.",
  },
  {
    question: "What is the function of certificates and video recaps?",
    answer: "Certificates celebrate every performance and video recaps capture it.",
  },
  {
    question: "How to calculate the Zoom meeting time according to the time zone in your country?",
    answer: "Compare UTC+8 with your own local time and adjust the clock in your head.",
  },
  {
    question: "Can I hold a Zoom meeting to give a talk about practice techniques?",
    answer: "Yes, a short talk during the Zoom meeting is welcome.",
  },
];

const ABOUT = {
  title: "Introduction about Tonicist",
  description:
    "We are a non-profit online piano performance association.\n\nOur volunteers distribute the Google form in WhatsApp, and performers vote on dates.",
  staff: [
    { name: "Hoi Wing (Acemca) Lam", role: "Founder" },
    { name: "Eveline", role: "Volunteer" },
  ],
};

const EXTRA_TEXT = readFileSync(
  new URL("../ai-resources/ai-extra-context.txt", import.meta.url),
  "utf8",
);

const index = buildIndex(buildEntries({ faqItems: FAQ_ITEMS, about: ABOUT, extraContextText: EXTRA_TEXT }));
const answer = (query, options) => composeReply(index, query, options);
const entryId = (result) => result.topic?.id;

test("normalize strips diacritics, curly quotes and punctuation noise", () => {
  assert.equal(normalize("Don’t touch — the Zoom Meeting!"), "dont touch the zoom meeting");
  assert.equal(normalize("UTC+8"), "utc 8");
});

test("stem does not over-clip -es words, so plurals still match", () => {
  assert.equal(stem("certificates"), "certificate");
  assert.equal(stem("classes"), "class");
  assert.equal(stem("goes"), "go");
  assert.equal(stem("held"), "hold");
  assert.equal(stem("is"), "is");
});

test("tokenize indexes raw and stemmed forms so either side matches", () => {
  const tokens = tokenize("I missed the meetings and got certificates");
  assert.ok(tokens.includes("meetings") && tokens.includes("meeting"));
  assert.ok(tokens.includes("certificates") && tokens.includes("certificate"));
});

test("chunkExtraContext makes one memory per ## block and skips the file title", () => {
  const chunks = chunkExtraContext(EXTRA_TEXT);
  assert.ok(chunks.length >= 5, "expected several curated notes");
  assert.ok(!chunks.some((c) => c.title.startsWith("#")));
  assert.ok(chunks.every((c) => c.title && c.body && c.body.length >= 40));
  assert.ok(chunks.some((c) => /founded/i.test(c.title + c.body)));
});

test("buildAboutChunks turns the description and staff roster into memories", () => {
  const chunks = buildAboutChunks(ABOUT);
  const roster = chunks.find((c) => c.id === "about:team");
  assert.ok(roster.body.includes("Hoi Wing (Acemca) Lam"));
  assert.ok(roster.body.includes("Founder"));
  assert.equal(buildAboutChunks(null).length, 0);
});

test("empty or missing content yields an empty corpus instead of throwing", () => {
  const empty = buildIndex(buildEntries({ faqItems: undefined, about: null, extraContextText: "" }));
  assert.equal(empty.entries.length, 0);
  assert.equal(composeReply(empty, "hello there", { turn: 1 }).kind, "greeting");
});

test("classifies greetings and capability questions without searching", () => {
  assert.equal(classifyIntent("hi"), "greeting");
  assert.equal(classifyIntent("what can you do"), "capability");
  assert.equal(classifyIntent("can i perform twice"), "question");
});

test("outOfDomain catches requests the FAQs can never answer", () => {
  assert.ok(outOfDomain("write me a poem about rain"));
  assert.ok(outOfDomain("translate this into spanish"));
  assert.ok(outOfDomain("what is the capital of france"));
  // "write" legitimately appears in the FAQs, so it must not be blocked alone.
  assert.ok(!outOfDomain("what should I write in the introduction"));
});

test("trigger words that exist in FAQ titles still get answered", () => {
  // The live FAQs really do contain "calculate" and "music theory", so those words
  // only refuse when nothing in the corpus backs the query up.
  assert.ok(!outOfDomain("how do I calculate the zoom meeting time"));
  assert.equal(entryId(answer("how do i calculate the zoom time for my country", { turn: 1 })), "faq:8");
  assert.ok(outOfDomainWeakEvidence("explain chord progressions to me"));
  assert.equal(answer("calculate 18 times 4", { turn: 1 }).kind, "refusal");
});

test("answers from the FAQ whose wording is closest", () => {
  const cases = [
    ["faq:1", "can i perform if i did not fill the google form"],
    ["faq:2", "what happens if i submitted the form but cannot perform"],
    ["faq:0", "how do i join the group"],
    ["faq:0", "what do i need before joining the group"],
    ["faq:3", "do i have to show my face on zoom"],
    ["faq:6", "can i get my certificate again after deleting it"],
    ["faq:4", "what should i do before the zoom meeting starts"],
  ];
  for (const [expected, query] of cases) {
    assert.equal(entryId(answer(query, { turn: 1 })), expected, `query: ${query}`);
  }
});

test("negation adjacency separates the two Google form FAQs", () => {
  // Both share google + form + perform + submit; only the negated verb differs.
  assert.equal(entryId(answer("can i perform if i did not submit the google form", { turn: 1 })), "faq:1");
  assert.equal(entryId(answer("i submitted the form but cannot perform", { turn: 1 })), "faq:2");
});

// These cases pin routing rather than the synonym table itself: a cluster whose
// spellings are chopped ("prerequisit", "submiss") is inert but still well-formed,
// so only the query outcome detects it. Every expectation below was measured.
test("everyday phrasing reaches the FAQ the visitor means", () => {
  const cases = [
    ["faq:0", "how do i get started"],
    ["faq:0", "what should i need to get started"],
    ["faq:0", "i am a total newbie and nervous"],
    ["faq:0", "what do i need before joining"],
    ["faq:0", "what gear do i require"],
    ["faq:5", "how long am i on stage"],
    ["faq:6", "can i get the paper again"],
  ];
  for (const [expected, query] of cases) {
    assert.equal(entryId(answer(query, { turn: 1 })), expected, `query: ${query}`);
  }
});

test("negation scope skips the filler between the negation and its verb", () => {
  // "forgot to submit" and "no longer perform" negate the word two tokens away.
  assert.equal(entryId(answer("i forgot to submit the form", { turn: 1 })), "faq:1");
  assert.equal(entryId(answer("i can no longer perform after signing up", { turn: 1 })), "faq:2");
});

test("a query of only grammar words hedges instead of answering", () => {
  // "should", "want", "need" and "get" sit in most FAQ titles, so they carry no topic.
  for (const query of ["what should i do", "how do i get in"]) {
    const result = answer(query, { turn: 1 });
    assert.notEqual(result.kind, "answer", `query: ${query}`);
    assert.ok(!result.topic, `query: ${query}`);
  }
});

test("bare help asks about the assistant, wanting to help is volunteering", () => {
  assert.equal(answer("help", { turn: 1 }).kind, "capability");
  assert.equal(answer("can you help", { turn: 1 }).kind, "capability");
  assert.notEqual(answer("i would like to help out", { turn: 1 }).kind, "capability");
});

test("undocumented topics land on the note that records the gap", () => {
  const fee = answer("is there a fee", { turn: 1 });
  assert.match(String(entryId(fee)), /^note:/);
  assert.match(fee.text, /not recorded|do not know|no figure/i);
});

test("routes roster and notes questions to their own source", () => {
  const founder = answer("who founded the association", { turn: 1 });
  assert.equal(entryId(founder), "note:1");
  assert.equal(founder.sourceLabel, "From our notes");
  assert.ok(founder.text.includes("Hoi Wing (Acemca) Lam"));

  // Volunteer wording is spread across the roster and the About paragraphs, and the
  // informative-term gate is corpus-size relative (INFORMATIVE_DF is calibrated on
  // the live 48-FAQ corpus, where the word is rarer). What must hold either way is
  // that the question routes to the About page, never to a FAQ or a note.
  const volunteers = answer("who are the volunteers", { turn: 1 });
  const picked = volunteers.topic?.id ?? volunteers.chips?.[0]?.id;
  assert.match(String(picked), /^about:/);
  assert.ok(["answer", "partial"].includes(volunteers.kind));
});

test("falls back honestly instead of inventing an answer", () => {
  const refusals = [
    "write me a poem about rain",
    "what is the weather today",
    "calculate 18 times 4 for me",
    "who won the world cup",
    "translate hello into french",
  ];
  const FIXED_TEXTS = [
    "I don't remember anything about that.",
    "That isn't part of what I know about the Tonicist Association.",
    "I'm not sure — I don't have that in my notes.",
    "That's not in the FAQs or notes I was given.",
    "I'm not sure which one you mean — is it one of these?",
    "I don't have a clear answer for that. The closest I have is these:",
  ];
  for (const query of refusals) {
    const result = answer(query, { turn: 1 });
    assert.notEqual(result.kind, "answer", `should not answer: ${query}`);
    assert.ok(!result.topic, `should not claim a source: ${query}`);
    assert.ok(FIXED_TEXTS.includes(result.text), `text must be a fixed phrase: ${query} -> ${result.text}`);
    assert.ok(!result.text.includes("\n"), `fallbacks stay a single sentence: ${query}`);
  }
});

test("refusal text is always one of the fixed phrasings", () => {
  const result = answer("write me a poem about rain", { turn: 4 });
  assert.equal(result.kind, "refusal");
  assert.equal(result.text, "I don't remember anything about that.");
  assert.equal(result.sourceLabel, "");
});

test("near-exact ties ask which one is meant rather than guessing", () => {
  const { hits } = retrieve(index, "certificate", {});
  const decision = decide(hits);
  assert.ok(["tied", "high"].includes(decision));
  assert.ok(hits.length >= 2, "the corpus should offer alternatives for a bare keyword");
});

test("every answer is verbatim corpus text", () => {
  for (const query of [
    "what are the prerequisites",
    "camera during zoom meeting",
    "who are the volunteers",
  ]) {
    const result = answer(query, { turn: 1 });
    if (result.kind !== "answer") continue;
    const entry = index.entries[result.topic.index];
    assert.equal(result.text, entry.body);
    assert.equal(result.title, entry.title);
  }
});

test("thin follow-ups stay on the previous topic", () => {
  const first = answer("what should performers do before and during the zoom meeting", { turn: 1 });
  assert.equal(entryId(first), "faq:4");

  const followUp = answer("and what about the camera", { lastTopic: first.topic, turn: 2 });
  assert.equal(entryId(followUp), "faq:3");
});

test("carry-over expires so a stale topic cannot hijack a new question", () => {
  const first = answer("what should performers do before and during the zoom meeting", { turn: 1 });
  const muchLater = answer("how do i join", { lastTopic: first.topic, turn: 20 });
  assert.equal(entryId(muchLater), "faq:0");
});

test("chips point at other relevant entries and exclude the answered one", () => {
  const result = answer("certificate", { turn: 1 });
  const ids = (result.chips || []).map((c) => c.id);
  assert.ok(!ids.includes(entryId(result)), "chips must not repeat the answered entry");
  assert.ok(ids.length <= 4);
});
