"use client";

import React from "react";

const STATUS_MAP: Record<
  string,
  { label: string; bg: string; text: string; border: string }
> = {
  draft: {
    label: "Draft",
    bg: "#F3EFE9",
    text: "#4A3A2E",
    border: "#DDD4C8",
  },
  approved: {
    label: "Published",
    bg: "#E9F5EE",
    text: "#1F6F3D",
    border: "#BBE0C9",
  },
  published: {
    label: "Published",
    bg: "#E9F5EE",
    text: "#1F6F3D",
    border: "#BBE0C9",
  },
  publish: {
    label: "Published",
    bg: "#E9F5EE",
    text: "#1F6F3D",
    border: "#BBE0C9",
  },
  active: {
    label: "Published",
    bg: "#E9F5EE",
    text: "#1F6F3D",
    border: "#BBE0C9",
  },
  in_review: {
    label: "Menunggu Review",
    bg: "#FFF4E2",
    text: "#9A5B06",
    border: "#F2D29B",
  },
  need_review: {
    label: "Menunggu Review",
    bg: "#FFF4E2",
    text: "#9A5B06",
    border: "#F2D29B",
  },
  pending: {
    label: "Menunggu Review",
    bg: "#FFF4E2",
    text: "#9A5B06",
    border: "#F2D29B",
  },
  pending_review: {
    label: "Menunggu Review",
    bg: "#FFF4E2",
    text: "#9A5B06",
    border: "#F2D29B",
  },
  rejected: {
    label: "Ditolak",
    bg: "#FDECEC",
    text: "#B42318",
    border: "#F5C2C0",
  },
  decline: {
    label: "Ditolak",
    bg: "#FDECEC",
    text: "#B42318",
    border: "#F5C2C0",
  },
  revision: {
    label: "Ditolak",
    bg: "#FDECEC",
    text: "#B42318",
    border: "#F5C2C0",
  },
  revision_needed: {
    label: "Ditolak",
    bg: "#FDECEC",
    text: "#B42318",
    border: "#F5C2C0",
  },
  revision_required: {
    label: "Ditolak",
    bg: "#FDECEC",
    text: "#B42318",
    border: "#F5C2C0",
  },
  revisi: {
    label: "Ditolak",
    bg: "#FDECEC",
    text: "#B42318",
    border: "#F5C2C0",
  },
  archived: {
    label: "Arsip",
    bg: "#F4F2EF",
    text: "#6E6259",
    border: "#DFD8CE",
  },
};

export function normalizeDesignerStatus(
  status?: string | null
): "draft" | "in_review" | "approved" | "rejected" {
  const s = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (s === "approved" || s === "published" || s === "publish" || s === "active" || s === "aktif") {
    return "approved";
  }
  if (s === "in_review" || s === "need_review" || s === "pending" || s === "pending_review") {
    return "in_review";
  }
  if (
    s === "rejected" ||
    s === "decline" ||
    s === "revision" ||
    s === "revision_needed" ||
    s === "revision_required" ||
    s === "revisi"
  ) {
    return "rejected";
  }
  return "draft";
}

export function DesignerStatusTag({ status }: { status: string }) {
  const normalized = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  const token = STATUS_MAP[normalized] ?? STATUS_MAP.draft;

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold leading-4 whitespace-nowrap border"
      style={{
        backgroundColor: token.bg,
        color: token.text,
        borderColor: token.border,
      }}
    >
      {token.label}
    </span>
  );
}
