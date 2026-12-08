import { useState } from "react";
import {
  addCategory,
  normalizeFaqs,
  removeCategory,
  renameCategory,
} from "../../../utils/faqCategories";

export default function FaqsEditor({ faqs, onChange }) {
  // Always edit the normalized shape, so legacy documents are migrated by the
  // first change and every emitted object has valid categories.
  const normalized = normalizeFaqs(faqs);
  const [renames, setRenames] = useState({});
  const [newCategoryName, setNewCategoryName] = useState("");

  const firstCategoryId = normalized.categories[0].id;
  const trimmedNewName = newCategoryName.trim();
  const canAddCategory =
    trimmedNewName !== "" &&
    !normalized.categories.some(
      (category) => category.name.toLowerCase() === trimmedNewName.toLowerCase(),
    );

  // Update a single item
  function updateItem(index, newItem) {
    const updated = normalized.items.map((item, i) =>
      i === index ? newItem : item,
    );
    onChange(normalizeFaqs({ ...normalized, items: updated }));
  }

  // Add new FAQ at the end, in the first category
  function addItem() {
    const newItem = {
      question: "",
      answer: "",
      pdfPath: "",
      category: firstCategoryId,
    };
    onChange(
      normalizeFaqs({ ...normalized, items: [...normalized.items, newItem] }),
    );
  }

  // Remove an FAQ
  function removeItem(index) {
    const updated = normalized.items.filter((_, i) => i !== index);
    onChange(normalizeFaqs({ ...normalized, items: updated }));
  }

  function setRenameDraft(id, value) {
    setRenames((prev) => ({ ...prev, [id]: value }));
  }

  function clearRenameDraft(id) {
    setRenames((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function commitRename(id) {
    const draft = renames[id];
    if (typeof draft !== "string") return;
    onChange(renameCategory(normalized, id, draft));
    clearRenameDraft(id);
  }

  function handleAddCategory() {
    if (!canAddCategory) return;
    onChange(addCategory(normalized, trimmedNewName));
    setNewCategoryName("");
  }

  function handleRemoveCategory(category) {
    if (normalized.categories.length <= 1) return;
    const fallback = normalized.categories.find((c) => c.id !== category.id);
    const count = normalized.items.filter(
      (item) => item.category === category.id,
    ).length;
    const confirmed = window.confirm(
      `Delete category "${category.name}"? ${count} question${
        count === 1 ? "" : "s"
      } will move to "${fallback.name}".`,
    );
    if (!confirmed) return;
    onChange(removeCategory(normalized, category.id));
    clearRenameDraft(category.id);
  }

  return (
    <div style={{ marginTop: 30 }}>
      <h2 style={{ textAlign: "left" }}>FAQs Section</h2>

      {/* TITLE */}
      <label>Title</label>
      <input
        value={normalized.title}
        onChange={(e) =>
          onChange(normalizeFaqs({ ...normalized, title: e.target.value }))
        }
        style={{ marginBottom: "30px" }}
      />

      {/* CATEGORIES */}
      <h3 style={{ textAlign: "left" }}>Categories</h3>
      <p style={styles.hint}>
        Rename a category and click outside the field to apply. New questions use
        the first category. Empty categories stay here but are hidden on the FAQ
        page.
      </p>

      {normalized.categories.map((category) => {
        const count = normalized.items.filter(
          (item) => item.category === category.id,
        ).length;
        const isLast = normalized.categories.length <= 1;
        return (
          <div key={category.id} style={styles.categoryRow}>
            <input
              value={renames[category.id] ?? category.name}
              onChange={(e) => setRenameDraft(category.id, e.target.value)}
              onBlur={() => commitRename(category.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              style={styles.categoryInput}
            />
            <span style={styles.categoryCount}>
              {count} FAQ{count === 1 ? "" : "s"}
            </span>
            <button
              onClick={() => handleRemoveCategory(category)}
              disabled={isLast}
              style={{
                ...styles.removeButton,
                cursor: isLast ? "not-allowed" : "pointer",
                opacity: isLast ? 0.5 : 1,
              }}
            >
              Delete
            </button>
          </div>
        );
      })}

      <div style={styles.addRow}>
        <input
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddCategory();
          }}
          placeholder="New category name"
          style={styles.categoryInput}
        />
        <button
          onClick={handleAddCategory}
          disabled={!canAddCategory}
          style={{
            ...styles.addButton,
            cursor: canAddCategory ? "pointer" : "not-allowed",
            opacity: canAddCategory ? 1 : 0.5,
          }}
        >
          Add Category
        </button>
      </div>

      {normalized.items.map((item, index) => (
        <FaqItemEditor
          key={index}
          index={index}
          item={item}
          categories={normalized.categories}
          onChange={(v) => updateItem(index, v)}
          onDelete={() => removeItem(index)}
        />
      ))}

      <button
        onClick={addItem}
        style={{
          width: "100%",
          padding: "10px 0",
          fontSize: "20px",
          borderRadius: "20px",
          cursor: "pointer",
          marginTop: "20px",
        }}
      >
        + Add FAQ
      </button>
    </div>
  );
}

// -----------------------------------------------------
// FaqItemEditor (subcomponent)
// -----------------------------------------------------
function FaqItemEditor({ item, index, categories, onChange, onDelete }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: 15,
        marginBottom: 10,
        borderRadius: 8,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <h4>FAQ #{index + 1}</h4>
      <label>Category</label>
      <select
        value={item.category}
        onChange={(e) => onChange({ ...item, category: e.target.value })}
      >
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      <label>Question</label>
      <input
        value={item.question}
        onChange={(e) => onChange({ ...item, question: e.target.value })}
      />
      <label>Answer</label>
      <textarea
        value={item.answer}
        onChange={(e) => onChange({ ...item, answer: e.target.value })}
      />
      <label>PDF Path</label>
      <input
        value={item.pdfPath}
        onChange={(e) => onChange({ ...item, pdfPath: e.target.value })}
      />
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={onDelete}
          style={{
            marginTop: 10,
            backgroundColor: "red",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          - Remove
        </button>
      </div>
    </div>
  );
}

const styles = {
  hint: {
    textAlign: "left",
    margin: "0 0 15px",
    fontSize: "0.9rem",
    color: "#555",
  },
  categoryRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  categoryInput: {
    flex: 1,
    padding: "6px 8px",
  },
  categoryCount: {
    fontSize: "0.85rem",
    color: "#666",
    whiteSpace: "nowrap",
  },
  removeButton: {
    backgroundColor: "red",
    color: "inherit",
    padding: "6px 10px",
  },
  addRow: {
    display: "flex",
    gap: 10,
    margin: "15px 0 25px",
  },
  addButton: {
    padding: "6px 12px",
  },
};
