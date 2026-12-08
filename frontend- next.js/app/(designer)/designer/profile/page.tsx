"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertTriangle, Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useUserManagement } from "@/context/UserManagementContext";
import { DesignerPageHeader } from "../components/DesignerPageHeader";

export default function DesignerProfilePage() {
  const { getDesignerStatus } = useUserManagement();
  const currentStatus = getDesignerStatus("designer@inviteu.id");
  const isAccountActive = currentStatus === "active";
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <DesignerPageHeader
        title="Profil Designer"
        description="Informasi akun dan profil desainer."
        actions={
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

      {saveSuccess && (
        <div className="rounded-md border border-[#BBE0C9] bg-[#E9F5EE] p-3 text-xs text-[#1F6F3D] font-semibold flex items-center gap-2">
          <CheckCircle2 size={15} />
          <span>Perubahan profil berhasil disimpan.</span>
        </div>
      )}

      <Card className="p-5 rounded-md border-[#E4DDD4] bg-white shadow-none">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Nama Lengkap" defaultValue="Lead Designer InviteU" />
          <Input label="Email" defaultValue="designer@inviteu.id" disabled />
          <Input label="Spesialisasi" defaultValue="Wedding & Typography" />
          <Input label="Portofolio" defaultValue="https://behance.net/rian-inviteu" />
          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              className="!bg-[#F5A638] !text-[#24140B] hover:!bg-[#E39422] font-semibold !rounded-md inline-flex items-center gap-2"
            >
              <Save size={14} />
              <span>Simpan Perubahan</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
