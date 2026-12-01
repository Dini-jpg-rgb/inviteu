"use client";

import React from "react";
import { Tag } from "antd";

const statusTokens: Record<string, { label: string; className: string }> = {
  draft: { label: "Draft", className: "draft" },
  approved: { label: "Approved", className: "active" },
  published: { label: "Approved", className: "active" },
  active: { label: "Approved", className: "active" },
  aktif: { label: "Approved", className: "active" },
  in_review: { label: "Pending Review", className: "review" },
  pending: { label: "Pending Review", className: "review" },
  pending_review: { label: "Pending Review", className: "review" },
  revision_required: { label: "Revision Required", className: "rejected" },
  revision_needed: { label: "Revision Required", className: "rejected" },
  revision: { label: "Revision Required", className: "rejected" },
  revisi: { label: "Revision Required", className: "rejected" },
  rejected: { label: "Rejected", className: "rejected" },
  expired: { label: "Expired", className: "expired" },
  archived: { label: "Archived", className: "archived" },
  inactive: { label: "Inactive", className: "inactive" },
};

export function DesignerStatusTag({
  status,
}: {
  status: string;
}) {
  const normalized = status.trim().toLowerCase().replace(/[\s-]+/g, "_");
  const token = statusTokens[normalized] ?? {
    label: status,
    className: "unknown",
  };
  return (
    <Tag className={`designer-status-tag designer-status-${token.className}`}>
      {token.label}
    </Tag>
  );
}
