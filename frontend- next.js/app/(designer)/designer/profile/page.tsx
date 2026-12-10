"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertTriangle, Save, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useDesignerTemplates } from "../DesignerTemplatesContext";
import { DesignerPageHeader } from "../components/DesignerPageHeader";

export default function DesignerProfilePage() {
  const { user } = useAuth();
  const {
    designerProfile,
    isProfileLoading,
    refreshProfile,
    updateProfile,
  } = useDesignerTemplates();

  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftPhone, setDraftPhone] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeProfile =
    designerProfile ||
    (user
      ? {
          id: Number(user.id) || 0,
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || null,
          role: user.role || "designer",
          status: user.status || "active",
        }
      : null);

  const name = draftName ?? activeProfile?.name ?? "";
  const phone = draftPhone ?? activeProfile?.phone ?? "";

  const isAccountActive =
    (activeProfile?.status || "active").toLowerCase() === "active";

  const roleLabel =
    (activeProfile?.role || "designer").toLowerCase() === "admin"
      ? "Admin"
      : "Designer";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSaveSuccess(false);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setErrorMessage("Nama lengkap wajib diisi.");
      return;
    }
    if (trimmedPhone.length > 50) {
      setErrorMessage("Nomor telepon maksimal 50 karakter.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: trimmedName,
        phone: trimmedPhone,
      });
      setDraftName(null);
      setDraftPhone(null);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan perubahan profil.";
      setErrorMessage(msg);
    } finally {
      setSaving(false);
    }
  };

  if (isProfileLoading && !activeProfile) {
    return (
      <div className="max-w-2xl space-y-5 animate-pulse">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4DDD4]">
          <div className="space-y-1.5">
            <div className="h-6 w-40 rounded bg-[#E4DDD4]" />
            <div className="h-3.5 w-56 rounded bg-[#EFEAE2]" />
          </div>
          <div className="h-6 w-16 rounded bg-[#E4DDD4]" />
        </div>
        <div className="rounded-md border border-[#E4DDD4] bg-white p-5 space-y-4">
          <div className="h-10 rounded bg-[#F2EDE6]" />
          <div className="h-10 rounded bg-[#F2EDE6]" />
          <div className="h-10 rounded bg-[#F2EDE6]" />
          <div className="h-10 rounded bg-[#F2EDE6]" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-5">
      <DesignerPageHeader
        title="Profil Designer"
        description="Informasi akun Designer yang sedang aktif pada sistem InviteU."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshProfile()}
              title="Muat ulang profil dari server"
              className="h-7 px-2.5 rounded border border-[#DFD7CD] bg-white hover:border-[#D98218] text-xs font-semibold text-[#5A4B40] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw
                size={12}
                className={isProfileLoading ? "animate-spin" : ""}
              />
              <span>Sinkron</span>
            </button>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold border ${
                isAccountActive
                  ? "bg-[#E9F5EE] text-[#1F6F3D] border-[#BBE0C9]"
                  : "bg-[#FDECEC] text-[#B42318] border-[#F5C2C0]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-xs ${
                  isAccountActive ? "bg-[#1F6F3D]" : "bg-[#B42318]"
                }`}
              />
              <span>{isAccountActive ? "Aktif" : "Nonaktif"}</span>
            </span>
          </div>
        }
      />

      {!isAccountActive && (
        <div className="rounded-md border border-[#F5C2C0] bg-[#FDECEC] p-3.5 text-xs text-[#B42318] flex items-start gap-2.5">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold m-0">Akun Dinonaktifkan</p>
            <p className="mt-0.5 mb-0">
              Pengajuan template baru dibatasi sementara oleh administrator.
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-md border border-[#F5C2C0] bg-[#FDECEC] p-3 text-xs text-[#B42318] font-medium flex items-center gap-2">
          <AlertTriangle size={15} className="shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="rounded-md border border-[#BBE0C9] bg-[#E9F5EE] p-3 text-xs text-[#1F6F3D] font-semibold flex items-center gap-2">
          <CheckCircle2 size={15} />
          <span>Perubahan profil berhasil disimpan ke server.</span>
        </div>
      )}

      <Card className="p-5 rounded-md border-[#E4DDD4] bg-white shadow-none">
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nama Lengkap"
            value={name}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="Masukkan nama lengkap"
            required
          />
          <Input
            label="Email"
            value={activeProfile?.email || ""}
            disabled
          />
          <Input
            label="Nomor Telepon"
            value={phone}
            onChange={(e) => setDraftPhone(e.target.value)}
            placeholder="Contoh: 081234567890"
            maxLength={50}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Peran Akun" value={roleLabel} disabled />
            <Input
              label="ID Akun"
              value={activeProfile?.id ? `#${activeProfile.id}` : "-"}
              disabled
            />
          </div>
          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              disabled={saving}
              className="!bg-[#F5A638] !text-[#24140B] hover:!bg-[#E39422] font-semibold !rounded-md inline-flex items-center gap-2 disabled:opacity-60"
            >
              <Save size={14} />
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
