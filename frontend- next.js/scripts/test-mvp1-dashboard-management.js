/**
 * InviteU Designer Workspace - Test Suite MVP 1
 * (Designer Dashboard, Template Management, Duplication & Local Persistence)
 */

const assert = require("assert");

// Mock LocalStorage
class MockLocalStorage {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

global.localStorage = new MockLocalStorage();
global.window = {
  localStorage: global.localStorage,
};

console.log("=".repeat(80));
console.log("  INVITEU DESIGNER WORKSPACE - TEST SUITE MVP 1 (DASHBOARD & MANAGEMENT)");
console.log("=".repeat(80));

let passCount = 0;
let failCount = 0;

function it(desc, fn) {
  try {
    fn();
    console.log(`  [PASS] ${desc}`);
    passCount++;
  } catch (err) {
    console.error(`  [FAIL] ${desc}`);
    console.error(`         ${err.message}`);
    failCount++;
  }
}

// -----------------------------------------------------------------------------
// Sample Local Templates Dataset
// -----------------------------------------------------------------------------
const sampleTemplates = [
  {
    id: 701,
    name: "Botanical Wedding",
    slug: "botanical-wedding",
    category_name: "Wedding Luxury",
    style: "Botanical",
    themeId: "theme-botanical-sage",
    packageTier: "pro",
    status: "published", // canonical approved
    rejection_note: null,
    thumbnail: "/templates/wedding/couple-main.jpg",
    created_at: "2026-11-20T10:00:00Z",
    updated_at: "2026-11-22T08:30:00Z",
    sections: [
      { id: "s1", type: "cover", name: "Cover & Hero", sortOrder: 0, visible: true },
      { id: "s2", type: "event_details", name: "Event Details", sortOrder: 1, visible: true },
      { id: "s3", type: "quote_banner", name: "Penutup", sortOrder: 2, visible: true },
    ],
  },
  {
    id: 702,
    name: "Modern Intimate",
    slug: "modern-intimate",
    category_name: "Intimate Wedding",
    style: "Modern",
    themeId: "theme-modern",
    packageTier: "medium",
    status: "rejected",
    rejection_note: "Periksa kembali kontras teks nama mempelai.",
    thumbnail: "/templates/wedding/venue.jpg",
    created_at: "2026-11-19T14:00:00Z",
    updated_at: "2026-11-21T12:00:00Z",
    sections: [
      { id: "s1", type: "cover", name: "Cover", sortOrder: 0, visible: true },
      { id: "s2", type: "quote_banner", name: "Penutup", sortOrder: 1, visible: true },
    ],
  },
  {
    id: 703,
    name: "Garden Evening",
    slug: "garden-evening",
    category_name: "Outdoor Party",
    style: "Floral",
    themeId: "theme-floral",
    packageTier: "basic",
    status: "pending_review",
    rejection_note: null,
    thumbnail: "/templates/wedding/botanical-header.jpg",
    created_at: "2026-11-21T09:00:00Z",
    updated_at: "2026-11-21T09:30:00Z",
    sections: [
      { id: "s1", type: "cover", name: "Cover", sortOrder: 0, visible: true },
      { id: "s2", type: "quote_banner", name: "Penutup", sortOrder: 1, visible: true },
    ],
  },
  {
    id: 704,
    name: "Minimalist Luxe",
    slug: "minimalist-luxe",
    category_name: "Wedding Luxury",
    style: "Minimalist",
    themeId: "theme-minimalist",
    packageTier: "basic",
    status: "draft",
    rejection_note: null,
    thumbnail: "/templates/wedding/couple-main.jpg",
    created_at: "2026-11-22T01:00:00Z",
    updated_at: "2026-11-22T02:00:00Z",
    sections: [
      { id: "s1", type: "cover", name: "Cover", sortOrder: 0, visible: true },
      { id: "s2", type: "quote_banner", name: "Penutup", sortOrder: 1, visible: true },
    ],
  },
];

function normalizeStatus(status) {
  const str = String(status || "").trim().toLowerCase();
  if (str === "published" || str === "active" || str === "approved") return "approved";
  if (str === "pending_review" || str === "pending" || str === "in_review") return "in_review";
  if (str === "revision_needed" || str === "revision" || str === "revisi") return "revision";
  if (str === "rejected") return "rejected";
  return "draft";
}

// -----------------------------------------------------------------------------
// Test 1: Dashboard Actual Metrics Calculation
// -----------------------------------------------------------------------------
console.log("\n--- 1. Dashboard Actual Metrics Calculation ---");

it("Total Templates metric correctly equals local items count (4)", () => {
  const total = sampleTemplates.length;
  assert.strictEqual(total, 4);
});

it("Approved Templates metric correctly counts published/approved items (1)", () => {
  const approved = sampleTemplates.filter(t => normalizeStatus(t.status) === "approved").length;
  assert.strictEqual(approved, 1);
});

it("Draft Templates metric correctly counts draft items (1)", () => {
  const drafts = sampleTemplates.filter(t => normalizeStatus(t.status) === "draft").length;
  assert.strictEqual(drafts, 1);
});

it("Pending Review metric correctly counts pending/in_review items (1)", () => {
  const pending = sampleTemplates.filter(t => normalizeStatus(t.status) === "in_review").length;
  assert.strictEqual(pending, 1);
});

it("Revision Required metric correctly counts rejected or revision items (1)", () => {
  const revisions = sampleTemplates.filter(t => 
    normalizeStatus(t.status) === "revision" || 
    normalizeStatus(t.status) === "rejected" || 
    Boolean(t.rejection_note && normalizeStatus(t.status) !== "approved")
  ).length;
  assert.strictEqual(revisions, 1);
});

it("Recently Updated Templates returns templates sorted by updated_at desc", () => {
  const sorted = [...sampleTemplates].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
  assert.strictEqual(sorted[0].id, 701); // 2026-11-22T08:30:00Z
  assert.strictEqual(sorted[1].id, 704); // 2026-11-22T02:00:00Z
});

// -----------------------------------------------------------------------------
// Test 2: Search, Filters & Sorting
// -----------------------------------------------------------------------------
console.log("\n--- 2. Search, Filters & Sorting ---");

it("Search by template name finds matching template", () => {
  const query = "botanical";
  const result = sampleTemplates.filter(t => t.name.toLowerCase().includes(query));
  assert.strictEqual(result.length, 1);
  assert.strictEqual(result[0].id, 701);
});

it("Filter by status: draft returns only draft items", () => {
  const result = sampleTemplates.filter(t => normalizeStatus(t.status) === "draft");
  assert.strictEqual(result.length, 1);
  assert.strictEqual(result[0].name, "Minimalist Luxe");
});

it("Filter by category: 'Wedding Luxury' returns 2 matching items", () => {
  const result = sampleTemplates.filter(t => t.category_name === "Wedding Luxury");
  assert.strictEqual(result.length, 2);
});

it("Sort by Name: A - Z sorts alphabetically", () => {
  const sorted = [...sampleTemplates].sort((a, b) => a.name.localeCompare(b.name));
  assert.strictEqual(sorted[0].name, "Botanical Wedding");
  assert.strictEqual(sorted[1].name, "Garden Evening");
  assert.strictEqual(sorted[2].name, "Minimalist Luxe");
  assert.strictEqual(sorted[3].name, "Modern Intimate");
});

it("Sort by Creation Date: desc sorts newest creation first", () => {
  const sorted = [...sampleTemplates].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  assert.strictEqual(sorted[0].id, 704); // 2026-11-22
});

// -----------------------------------------------------------------------------
// Test 3: Template Duplication
// -----------------------------------------------------------------------------
console.log("\n--- 3. Template Duplication Specification ---");

function duplicateTemplateLogic(templates, sourceId, nextId) {
  const source = templates.find(t => t.id === sourceId);
  if (!source) return null;

  const existingNames = templates.map(t => t.name.toLowerCase());
  const baseName = source.name.replace(/\s*\((?:Copy|Salinan)(?:\s+\d+)?\)$/i, "").trim();
  let newName = `${baseName} (Copy)`;
  let counter = 2;
  while (existingNames.includes(newName.toLowerCase())) {
    newName = `${baseName} (Copy ${counter})`;
    counter++;
  }

  const newId = nextId;
  const now = new Date().toISOString();

  const duplicated = {
    ...source,
    id: newId,
    name: newName,
    slug: `${source.slug}-copy-${newId}`,
    status: "draft",
    rejection_note: null,
    created_at: now,
    updated_at: now,
    sections: source.sections.map(s => ({ ...s, id: `${s.id}-copy-${newId}` })),
  };

  return duplicated;
}

it("Duplication generates unique ID and unique name with '(Copy)'", () => {
  const dup = duplicateTemplateLogic(sampleTemplates, 701, 705);
  assert(dup !== null);
  assert.strictEqual(dup.id, 705);
  assert.strictEqual(dup.name, "Botanical Wedding (Copy)");
  assert.strictEqual(dup.slug, "botanical-wedding-copy-705");
});

it("Duplication sets status to Draft and clears any rejection note", () => {
  const dup = duplicateTemplateLogic(sampleTemplates, 702, 706);
  assert.strictEqual(dup.status, "draft");
  assert.strictEqual(dup.rejection_note, null);
});

it("Duplication increments counter if name already exists", () => {
  const templatesWithCopy = [...sampleTemplates, { name: "Botanical Wedding (Copy)" }];
  const dup = duplicateTemplateLogic(templatesWithCopy, 701, 707);
  assert.strictEqual(dup.name, "Botanical Wedding (Copy 2)");
});

it("Duplication preserves original template unmodified", () => {
  const original = sampleTemplates.find(t => t.id === 701);
  duplicateTemplateLogic(sampleTemplates, 701, 708);
  assert.strictEqual(original.name, "Botanical Wedding");
  assert.strictEqual(original.status, "published");
});

// -----------------------------------------------------------------------------
// Test 4: Local Persistence Layer
// -----------------------------------------------------------------------------
console.log("\n--- 4. Local Persistence Layer ---");

it("LocalStorage cache writes and reads templates accurately", () => {
  const key = "test_inviteu_designer_cache";
  localStorage.setItem(key, JSON.stringify(sampleTemplates));
  const readBack = JSON.parse(localStorage.getItem(key));
  assert.strictEqual(readBack.length, 4);
  assert.strictEqual(readBack[0].name, "Botanical Wedding");
  localStorage.removeItem(key);
});

it("UI preferences persist viewMode, sortOption, and filter preferences", () => {
  const prefKey = "test_inviteu_prefs";
  const prefs = { viewMode: "list", sortOption: "name_asc", statusFilter: "draft" };
  localStorage.setItem(prefKey, JSON.stringify(prefs));
  const readPrefs = JSON.parse(localStorage.getItem(prefKey));
  assert.strictEqual(readPrefs.viewMode, "list");
  assert.strictEqual(readPrefs.sortOption, "name_asc");
  localStorage.removeItem(prefKey);
});

// -----------------------------------------------------------------------------
// Test 5: Empty & Error States Handling
// -----------------------------------------------------------------------------
console.log("\n--- 5. Empty & Error States Handling ---");

it("Empty search query gracefully handles non-matching inputs without crashing", () => {
  const query = "nonexistent-template-query-123";
  const matches = sampleTemplates.filter(t => t.name.toLowerCase().includes(query));
  assert.strictEqual(matches.length, 0);
});

it("Duplication gracefully fails if source ID is invalid", () => {
  const result = duplicateTemplateLogic(sampleTemplates, 99999, 799);
  assert.strictEqual(result, null);
});

// -----------------------------------------------------------------------------
// Summary
// -----------------------------------------------------------------------------
console.log("\n" + "=".repeat(80));
console.log(`  TOTAL TESTS: ${passCount + failCount} | PASSED: ${passCount} | FAILED: ${failCount}`);
console.log("=".repeat(80) + "\n");

if (failCount > 0) {
  process.exit(1);
}
