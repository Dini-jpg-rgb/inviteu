export interface DesignerWorkflowSubmissionPayload {
  id: number;
  name: string;
  slug: string;
  thumbnail?: string;
  category_name?: string;
  style?: string;
  themeCategory?: string;
  packageTier?: string;
  version?: string;
  sections?: Array<{ name?: string; type?: string }>;
  updated_at?: string;
}

export interface AdminDecisionSyncPayload {
  id: string;
  designerTemplateId?: number;
  designerSlug?: string;
  name: string;
  status: "pending_review" | "published" | "rejected" | "draft";
  rejectionReason?: string;
  version?: string;
}

const DESIGNER_CACHE_KEY = "inviteu_designer_templates_cache_v3";
const ADMIN_TEMPLATES_KEY = "inviteu_admin_templates_exact_v12";
const ADMIN_NOTIFICATIONS_KEY = "inviteu_admin_notifications_v1";

const DB_NAME = "InviteU_Designer_DB";
const DB_VERSION = 2;
const STORE_TEMPLATES = "templates";

function getActiveDesignerName(): string {
  if (typeof window === "undefined") return "Lead Designer InviteU";
  try {
    const rawUser = localStorage.getItem("inviteu_user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.name && String(parsed.name).trim()) {
        return String(parsed.name).trim();
      }
    }
  } catch {
    // ignore
  }
  return "Lead Designer InviteU";
}

function mapDesignerTierToAdminTier(
  packageTier?: string
): "Basic" | "Medium" | "Pro" {
  const lower = (packageTier || "").toLowerCase();
  if (lower.includes("3") || lower.includes("pro") || lower.includes("premium")) {
    return "Pro";
  }
  if (lower.includes("2") || lower.includes("medium")) {
    return "Medium";
  }
  return "Basic";
}

function buildAvatarLabel(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || "TP";
}

function formatAdminSubmittedAt(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${datePart}, ${hh}.${mm}`;
}

function extractAdminWidgets(
  sections?: Array<{ name?: string; type?: string }>
): string[] {
  if (!Array.isArray(sections) || sections.length === 0) {
    return ["Event Details", "Countdown", "Gallery", "RSVP"];
  }
  const result = new Set<string>(["Event Details"]);
  sections.forEach((sec) => {
    const t = `${sec.type || ""} ${sec.name || ""}`.toLowerCase();
    if (t.includes("countdown")) result.add("Countdown");
    if (t.includes("gallery") || t.includes("galeri")) result.add("Gallery");
    if (t.includes("rsvp") || t.includes("hadir")) result.add("RSVP");
    if (t.includes("map") || t.includes("lokasi")) result.add("Location / Maps");
    if (t.includes("gift") || t.includes("hadiah") || t.includes("amplop")) {
      result.add("Digital Gift");
    }
    if (t.includes("music") || t.includes("musik")) result.add("Music");
  });
  return Array.from(result);
}

/**
 * Called when Designer clicks "Ajukan ke Admin" / "Submit Ulang ke Admin" / "Ajukan".
 * Pushes/updates the template directly into Admin Template Management under "Pending Review"
 * and records an Admin Notification. Does NOT add any pre-seeded dummy items.
 */
export function submitDesignerTemplateToAdmin(
  template: DesignerWorkflowSubmissionPayload,
  options?: { isReupload?: boolean }
): void {
  if (typeof window === "undefined") return;

  const isReupload = Boolean(options?.isReupload);
  const adminId = `designer-${template.id}`;
  const designerName = getActiveDesignerName();
  const adminTier = mapDesignerTierToAdminTier(template.packageTier);
  const rawVer = (template.version || "1.0.0").replace(/^v/i, "");
  const displayVersion = `v${rawVer}`;
  const submittedAt = formatAdminSubmittedAt();

  // 1. Upsert into Admin Templates list in localStorage
  try {
    const raw = localStorage.getItem(ADMIN_TEMPLATES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const currentList = Array.isArray(parsed) ? parsed : [];

    const existingIdx = currentList.findIndex(
      (item: Record<string, unknown>) =>
        item.designerTemplateId === template.id ||
        item.id === adminId ||
        (template.slug && item.designerSlug === template.slug)
    );

    const existing = existingIdx >= 0 ? currentList[existingIdx] : null;
    const prevVersions = Array.isArray(existing?.versions) ? existing.versions : [];

    const newVersionEntry = {
      version: displayVersion,
      status: "pending_review",
      date: "Hari ini",
      note: isReupload
        ? "Upload ulang & perbaikan berdasarkan catatan penolakan Admin"
        : "Pengajuan template baru dari Designer",
    };

    const nextEntry = {
      ...(existing || {}),
      id: existing?.id || adminId,
      designerTemplateId: template.id,
      designerSlug: template.slug,
      name: template.name,
      avatarLabel: buildAvatarLabel(template.name),
      thumbnail: template.thumbnail || "/templates/wedding/couple-main.jpg",
      category:
        (template.category_name || "Wedding").toLowerCase() === "wedding"
          ? "Pernikahan"
          : template.category_name || "Pernikahan",
      theme: template.style || template.themeCategory || "Modern",
      fullName: template.name,
      tier: adminTier,
      version: displayVersion,
      designer: designerName,
      status: "pending_review",
      updatedAt: "Hari ini",
      updatedTimestamp: Date.now(),
      submittedAt,
      rejectionReason: undefined,
      widgets: extractAdminWidgets(template.sections),
      versions: [newVersionEntry, ...prevVersions],
    };

    const remaining = currentList.filter(
      (_: unknown, idx: number) => idx !== existingIdx
    );
    const updatedAdminList = [nextEntry, ...remaining];

    localStorage.setItem(ADMIN_TEMPLATES_KEY, JSON.stringify(updatedAdminList));
    window.dispatchEvent(new Event("inviteu_admin_templates_updated"));
  } catch (err) {
    console.error("Failed to sync submitted Designer template to Admin:", err);
  }

  // 2. Push notification to Admin notification bell
  try {
    const rawNotifs = localStorage.getItem(ADMIN_NOTIFICATIONS_KEY);
    const parsedNotifs = rawNotifs ? JSON.parse(rawNotifs) : [];
    const currentNotifs = Array.isArray(parsedNotifs) ? parsedNotifs : [];

    const notifItem = {
      id: `notif-designer-${template.id}-${Date.now()}`,
      type: "template_review",
      title: isReupload
        ? `Ajukan Ulang Template: ${template.name}`
        : `Review Template: ${template.name}`,
      subtitle: `${designerName} mengajukan template ${template.name} (${adminTier} · ${displayVersion}) untuk tinjauan Admin.`,
      time: "Baru saja",
      date: submittedAt,
      unread: true,
      targetUrl: `/admin/templates/${adminId}`,
      badgeText: "Review Template",
      designer: designerName,
      templateCategory: template.style || template.themeCategory || "Pernikahan",
    };

    const updatedNotifs = [
      notifItem,
      ...currentNotifs.filter(
        (n: Record<string, unknown>) =>
          n.targetUrl !== `/admin/templates/${adminId}` || !n.unread
      ),
    ];
    localStorage.setItem(ADMIN_NOTIFICATIONS_KEY, JSON.stringify(updatedNotifs));
    window.dispatchEvent(new Event("inviteu_admin_notifications_updated"));
  } catch (err) {
    console.error("Failed to add Admin review notification:", err);
  }
}

/**
 * Updates Designer IndexedDB record synchronously-style in background so rich data + status
 * stay consistent between localStorage cache and IndexedDB across reloads.
 */
function updateDesignerIndexedDbStatus(
  targetId: number | undefined,
  targetSlug: string | undefined,
  targetName: string,
  nextStatus: "approved" | "rejected",
  rejectionNote: string | null,
  updatedAt: string,
  historyEntry: Record<string, unknown>
): void {
  if (typeof window === "undefined" || !("indexedDB" in window)) return;
  try {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onsuccess = () => {
      try {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_TEMPLATES)) return;
        const tx = db.transaction(STORE_TEMPLATES, "readwrite");
        const store = tx.objectStore(STORE_TEMPLATES);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const all = Array.isArray(getAllReq.result) ? getAllReq.result : [];
          const match = all.find((item: Record<string, unknown>) => {
            if (targetId !== undefined && item.id === targetId) return true;
            if (targetSlug && item.slug === targetSlug) return true;
            if (
              typeof item.name === "string" &&
              item.name.toLowerCase() === targetName.toLowerCase()
            ) {
              return true;
            }
            return false;
          });
          if (match) {
            const updatedRecord = {
              ...match,
              status: nextStatus,
              rejection_note: rejectionNote,
              updated_at: updatedAt,
              submissionHistory: [
                historyEntry,
                ...(Array.isArray(match.submissionHistory)
                  ? match.submissionHistory
                  : []),
              ],
            };
            store.put(updatedRecord);
          }
        };
      } catch {
        // ignore IDB errors
      }
    };
  } catch {
    // ignore
  }
}

/**
 * Called when Admin clicks "Setujui" or "Tolak" on a template in Admin Template Management.
 * Syncs the decision back to the Designer workspace so:
 * - Rejected templates appear in Designer "Perlu Tindakan: Ditolak" + "Antrean & Template Terbaru" ("Ditolak")
 * - Approved templates move out of "Perlu Tindakan" and appear in "Antrean & Template Terbaru" ("Detail")
 *   and become available in Partner Catalog (/templates).
 */
export function syncAdminDecisionToDesigner(
  adminTemplate: AdminDecisionSyncPayload
): void {
  if (typeof window === "undefined") return;
  if (adminTemplate.status !== "published" && adminTemplate.status !== "rejected") {
    return;
  }

  const nextDesignerStatus: "approved" | "rejected" =
    adminTemplate.status === "published" ? "approved" : "rejected";
  const nowIso = new Date().toISOString();
  const rejectionNote =
    nextDesignerStatus === "rejected"
      ? adminTemplate.rejectionReason?.trim() ||
        "Perlu penyesuaian tampilan sebelum diajukan ulang ke Admin."
      : null;

  const parsedNumericId =
    adminTemplate.designerTemplateId ??
    (adminTemplate.id.startsWith("designer-")
      ? Number(adminTemplate.id.replace("designer-", ""))
      : undefined);
  const validNumericId =
    typeof parsedNumericId === "number" && !Number.isNaN(parsedNumericId)
      ? parsedNumericId
      : undefined;

  const historyEntry = {
    id: `sub-admin-${Date.now()}`,
    date: nowIso,
    templateVersion: (adminTemplate.version || "1.0.0").replace(/^v/i, ""),
    previousStatus: "in_review",
    currentStatus: nextDesignerStatus,
    actor: "Kurator",
    note:
      nextDesignerStatus === "rejected"
        ? rejectionNote || "Template ditolak Admin."
        : "Template disetujui Admin dan dipublikasikan ke katalog Partner.",
  };

  try {
    const raw = localStorage.getItem(DESIGNER_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        let matched = false;
        const nextList = parsed.map((item: Record<string, unknown>) => {
          const isMatch =
            (validNumericId !== undefined && item.id === validNumericId) ||
            (adminTemplate.designerSlug &&
              item.slug === adminTemplate.designerSlug) ||
            (typeof item.name === "string" &&
              item.name.toLowerCase() === adminTemplate.name.toLowerCase());

          if (!isMatch) return item;
          matched = true;
          return {
            ...item,
            status: nextDesignerStatus,
            rejection_note: rejectionNote,
            updated_at: nowIso,
            submissionHistory: [
              historyEntry,
              ...(Array.isArray(item.submissionHistory)
                ? item.submissionHistory
                : []),
            ],
          };
        });

        if (matched) {
          localStorage.setItem(DESIGNER_CACHE_KEY, JSON.stringify(nextList));
          window.dispatchEvent(new Event("inviteu_designer_templates_updated"));
        }
      }
    }
  } catch (err) {
    console.error("Failed to sync Admin decision to Designer localStorage:", err);
  }

  updateDesignerIndexedDbStatus(
    validNumericId,
    adminTemplate.designerSlug,
    adminTemplate.name,
    nextDesignerStatus,
    rejectionNote,
    nowIso,
    historyEntry
  );
}
