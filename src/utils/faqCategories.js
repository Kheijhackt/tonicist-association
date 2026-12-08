// Pure helpers for the category-based FAQ contract. No React imports so the
// node:test suites can import this module directly.
//
// faqs = {
//   title: string,
//   categories: [{ id: string, name: string }],
//   items: [{ question, answer, pdfPath, category }]
// }
// `category` is a category id (kebab-case slug), not a display name.

export const GENERAL_CATEGORY_ID = "general";
export const UNCATEGORIZED_CATEGORY_ID = "uncategorized";

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Return `base`, or `base-2`, `base-3`, ... when the id is already taken. */
function uniqueCategoryId(base, categories) {
  const used = new Set(categories.map((category) => category.id));
  if (!used.has(base)) return base;
  let suffix = 2;
  while (used.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

/**
 * Return a new faqs object that is guaranteed to have a `categories` array and
 * an `items` array whose entries all point at an existing category id.
 * Legacy flat documents get a single "General" category; unknown or missing
 * item categories fall into an appended "Uncategorized" category. The input is
 * never mutated.
 */
export function normalizeFaqs(raw) {
  const source = raw && typeof raw === "object" ? raw : {};

  const title = typeof source.title === "string" ? source.title : "";

  const items = (Array.isArray(source.items) ? source.items : [])
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      ...item,
      question: typeof item.question === "string" ? item.question : "",
      answer: typeof item.answer === "string" ? item.answer : "",
      pdfPath: typeof item.pdfPath === "string" ? item.pdfPath : "",
      category: typeof item.category === "string" ? item.category.trim() : "",
    }));

  const categories = [];
  const seenIds = new Set();
  const rawCategories = Array.isArray(source.categories) ? source.categories : [];

  for (const entry of rawCategories) {
    if (!entry || typeof entry !== "object") continue;
    const rawId = typeof entry.id === "string" ? entry.id.trim() : "";
    const rawName = typeof entry.name === "string" ? entry.name.trim() : "";
    const name = rawName || rawId;
    if (!name) continue;
    const id = rawId || slugify(name);
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);
    categories.push({ id, name });
  }

  // Legacy shape: no categories at all and no item carries a category.
  // Everything belongs to a single "General" category.
  const hasItemCategory = items.some((item) => item.category !== "");
  if (categories.length === 0 && !hasItemCategory) {
    categories.push({ id: GENERAL_CATEGORY_ID, name: "General" });
    for (const item of items) item.category = GENERAL_CATEGORY_ID;
  }

  const validIds = new Set(categories.map((category) => category.id));
  const needsFallback = items.some(
    (item) => !item.category || !validIds.has(item.category),
  );

  if (needsFallback && !validIds.has(UNCATEGORIZED_CATEGORY_ID)) {
    categories.push({ id: UNCATEGORIZED_CATEGORY_ID, name: "Uncategorized" });
    validIds.add(UNCATEGORIZED_CATEGORY_ID);
  }

  for (const item of items) {
    if (!item.category || !validIds.has(item.category)) {
      item.category = UNCATEGORIZED_CATEGORY_ID;
    }
  }

  return { ...source, title, categories, items };
}

/**
 * Non-empty groups in category order. Empty categories are intentionally
 * omitted (the admin editor uses normalizeFaqs and still sees them).
 */
export function groupFaqsByCategory(raw) {
  const normalized = normalizeFaqs(raw);
  return normalized.categories
    .map((category) => ({
      id: category.id,
      name: category.name,
      items: normalized.items.filter((item) => item.category === category.id),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Append a category. Blank names and case-insensitive duplicate names are
 * rejected (the normalized object is returned unchanged). The id is a slug of
 * the name, deduplicated against existing ids.
 */
export function addCategory(raw, name) {
  const normalized = normalizeFaqs(raw);
  const clean = typeof name === "string" ? name.trim() : "";
  if (!clean) return normalized;
  if (
    normalized.categories.some(
      (category) => category.name.toLowerCase() === clean.toLowerCase(),
    )
  ) {
    return normalized;
  }

  const id = uniqueCategoryId(slugify(clean) || "category", normalized.categories);
  return {
    ...normalized,
    categories: [...normalized.categories, { id, name: clean }],
  };
}

/**
 * Rename a category while keeping its id stable, so items need no rewrite.
 * Blank names, unknown ids and case-insensitive duplicate names are rejected.
 */
export function renameCategory(raw, id, name) {
  const normalized = normalizeFaqs(raw);
  const clean = typeof name === "string" ? name.trim() : "";
  if (!clean) return normalized;
  if (!normalized.categories.some((category) => category.id === id)) {
    return normalized;
  }
  if (
    normalized.categories.some(
      (category) =>
        category.id !== id && category.name.toLowerCase() === clean.toLowerCase(),
    )
  ) {
    return normalized;
  }

  return {
    ...normalized,
    categories: normalized.categories.map((category) =>
      category.id === id ? { ...category, name: clean } : category,
    ),
  };
}

/**
 * Remove a category and reassign its items to the first remaining category.
 * Refuses to remove the last category, so items can never be orphaned.
 */
export function removeCategory(raw, id) {
  const normalized = normalizeFaqs(raw);
  if (normalized.categories.length <= 1) return normalized;
  if (!normalized.categories.some((category) => category.id === id)) {
    return normalized;
  }

  const remaining = normalized.categories.filter((category) => category.id !== id);
  const fallbackId = remaining[0].id;

  return {
    ...normalized,
    categories: remaining,
    items: normalized.items.map((item) =>
      item.category === id ? { ...item, category: fallbackId } : item,
    ),
  };
}
