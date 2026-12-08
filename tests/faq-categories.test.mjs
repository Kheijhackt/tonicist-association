import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addCategory,
  groupFaqsByCategory,
  normalizeFaqs,
  removeCategory,
  renameCategory,
} from "../src/utils/faqCategories.js";

test("legacy flat FAQs become one General category", () => {
  const raw = {
    title: "FAQs",
    items: [
      { question: "Q1", answer: "A1", pdfPath: "" },
      { question: "Q2", answer: "A2" },
    ],
  };

  const normalized = normalizeFaqs(raw);

  assert.equal(normalized.title, "FAQs");
  assert.deepEqual(normalized.categories, [{ id: "general", name: "General" }]);
  assert.deepEqual(
    normalized.items.map((item) => item.category),
    ["general", "general"],
  );
  assert.deepEqual(
    normalized.items.map((item) => item.question),
    ["Q1", "Q2"],
  );

  const groups = groupFaqsByCategory(raw);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].id, "general");
  assert.equal(groups[0].name, "General");
  assert.equal(groups[0].items.length, 2);
});

test("unknown or missing item categories go to an appended Uncategorized bucket", () => {
  const raw = {
    title: "FAQs",
    categories: [
      { id: "joining", name: "Joining" },
      { id: "zoom", name: "Zoom" },
    ],
    items: [
      { question: "Q1", answer: "A1", category: "zoom" },
      { question: "Q2", answer: "A2", category: "retired" },
      { question: "Q3", answer: "A3" },
    ],
  };

  const normalized = normalizeFaqs(raw);

  assert.deepEqual(
    normalized.categories.map((category) => category.id),
    ["joining", "zoom", "uncategorized"],
  );
  assert.equal(normalized.categories.at(-1).name, "Uncategorized");
  assert.deepEqual(
    normalized.items.map((item) => item.category),
    ["zoom", "uncategorized", "uncategorized"],
  );
  assert.deepEqual(
    normalized.items.map((item) => item.question),
    ["Q1", "Q2", "Q3"],
  );
});

test("categorized items with no category list still land in Uncategorized", () => {
  const raw = {
    title: "FAQs",
    items: [{ question: "Q1", answer: "A1", category: "music" }],
  };

  const normalized = normalizeFaqs(raw);

  assert.deepEqual(normalized.categories, [
    { id: "uncategorized", name: "Uncategorized" },
  ]);
  assert.equal(normalized.items[0].category, "uncategorized");
});

test("category order and item order are preserved and empty categories are hidden from groups", () => {
  const raw = {
    title: "FAQs",
    categories: [
      { id: "zebra", name: "Zebra" },
      { id: "empty", name: "Empty" },
      { id: "alpha", name: "Alpha" },
    ],
    items: [
      { question: "A1", answer: "1", category: "alpha" },
      { question: "Z1", answer: "1", category: "zebra" },
      { question: "A2", answer: "2", category: "alpha" },
    ],
  };

  const normalized = normalizeFaqs(raw);
  const groups = groupFaqsByCategory(raw);

  assert.deepEqual(
    normalized.categories.map((category) => category.id),
    ["zebra", "empty", "alpha"],
  );
  assert.deepEqual(
    groups.map((group) => group.id),
    ["zebra", "alpha"],
  );
  assert.deepEqual(
    groups.map((group) => group.items.map((item) => item.question)),
    [["Z1"], ["A1", "A2"]],
  );
});

test("duplicate category ids are deduped keeping the first", () => {
  const raw = {
    title: "FAQs",
    categories: [
      { id: "general", name: "General" },
      { id: "general", name: "Duplicate" },
    ],
    items: [],
  };

  const normalized = normalizeFaqs(raw);

  assert.deepEqual(normalized.categories, [{ id: "general", name: "General" }]);
});

test("adding categories generates unique slugs and rejects blanks and duplicate names", () => {
  const base = normalizeFaqs({
    title: "FAQs",
    categories: [{ id: "general", name: "General" }],
    items: [],
  });

  const added = addCategory(base, "Zoom Tips");
  assert.deepEqual(added.categories.at(-1), { id: "zoom-tips", name: "Zoom Tips" });

  const duplicateName = addCategory(added, "  zoom tips ");
  assert.deepEqual(duplicateName.categories, added.categories);

  const blank = addCategory(added, "   ");
  assert.deepEqual(blank.categories, added.categories);

  const sameSlug = addCategory(added, "Zoom-Tips");
  assert.deepEqual(sameSlug.categories.at(-1), {
    id: "zoom-tips-2",
    name: "Zoom-Tips",
  });
});

test("renaming keeps the id and leaves item assignments untouched", () => {
  const raw = {
    title: "FAQs",
    categories: [
      { id: "general", name: "General" },
      { id: "zoom", name: "Zoom" },
    ],
    items: [
      { question: "Q1", answer: "A1", category: "general" },
      { question: "Q2", answer: "A2", category: "zoom" },
    ],
  };

  const renamed = renameCategory(raw, "general", "About & Joining");

  assert.deepEqual(
    renamed.categories.map((category) => category.id),
    ["general", "zoom"],
  );
  assert.equal(renamed.categories[0].name, "About & Joining");
  assert.deepEqual(
    renamed.items.map((item) => item.category),
    ["general", "zoom"],
  );

  const blank = renameCategory(renamed, "general", "  ");
  assert.equal(blank.categories[0].name, "About & Joining");

  const duplicate = renameCategory(renamed, "general", "zoom");
  assert.equal(duplicate.categories[0].name, "About & Joining");

  const unknown = renameCategory(renamed, "nope", "Other");
  assert.deepEqual(
    unknown.categories.map((category) => category.name),
    ["About & Joining", "Zoom"],
  );
});

test("removing a category reassigns its items and refuses the last category", () => {
  const raw = {
    title: "FAQs",
    categories: [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
    ],
    items: [
      { question: "Q1", answer: "1", category: "a" },
      { question: "Q2", answer: "2", category: "b" },
      { question: "Q3", answer: "3", category: "a" },
    ],
  };

  const removed = removeCategory(raw, "a");

  assert.deepEqual(removed.categories, [{ id: "b", name: "B" }]);
  assert.deepEqual(
    removed.items.map((item) => item.category),
    ["b", "b", "b"],
  );
  assert.deepEqual(
    removed.items.map((item) => item.question),
    ["Q1", "Q2", "Q3"],
  );

  const lastRefused = removeCategory(removed, "b");
  assert.deepEqual(lastRefused, removed);

  const unknown = removeCategory(raw, "nope");
  assert.deepEqual(unknown.categories, raw.categories);
});

test("guards null, undefined and non-array items", () => {
  for (const raw of [undefined, null, { title: "FAQs", items: "nope" }]) {
    const normalized = normalizeFaqs(raw);
    assert.deepEqual(normalized.categories, [{ id: "general", name: "General" }]);
    assert.deepEqual(normalized.items, []);
  }
});

test("helpers never mutate their input", () => {
  const raw = {
    title: "FAQs",
    categories: [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
    ],
    items: [
      { question: "Q1", answer: "1", category: "a" },
      { question: "Q2", answer: "2", category: "unknown" },
    ],
  };
  const snapshot = JSON.parse(JSON.stringify(raw));

  normalizeFaqs(raw);
  groupFaqsByCategory(raw);
  addCategory(raw, "New Category");
  renameCategory(raw, "a", "Renamed");
  removeCategory(raw, "a");

  assert.deepEqual(raw, snapshot);

  const legacy = { title: "FAQs", items: [{ question: "Q", answer: "A" }] };
  normalizeFaqs(legacy);
  assert.equal("category" in legacy.items[0], false);
});
