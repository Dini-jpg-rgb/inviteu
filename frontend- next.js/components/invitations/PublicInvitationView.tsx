"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  MessageSquareHeart,
  Send,
  UserCheck,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import {
  getPublicGuestbookApi,
  getPublicInvitationBySlugApi,
  PublicInvitationResponse,
  submitPublicGuestbookApi,
  submitPublicRsvpApi,
} from "@/lib/partner-api";
import { resolveBackendAssetUrl } from "@/lib/templates-api";
import { LocalDesignerTemplate } from "@/app/(designer)/designer/DesignerTemplatesContext";
import { hasElementorRawHtml } from "@/components/designer/preview/preview-utils";
import {
  isProTemplateSlug,
  ProTemplateInvitation,
  type ProTemplateSlug,
} from "@/app/(partner)/templates/components/ProTemplateRenderer";

const UnifiedTemplatePreview = dynamic(
  () =>
    import("@/components/designer/preview/UnifiedTemplatePreview").then(
      (m) => m.UnifiedTemplatePreview
    ),
  { ssr: false }
);

interface PublicInvitationViewProps {
  slug: string;
}

function buildPublicTemplateObject(data: PublicInvitationResponse) {
  const rawHtmlParts: string[] = [];
  const rawCssParts: string[] = [];
  const defaultSimulationData: Record<string, string> = {};
  const templatePhotoOverrides: Record<string, string> = {};
  const templateMapOverrides: Record<string, string> = {};
  let templateAudioUrl = "";

  const normalizedSections = (data.sections || []).map((sec) => {
    const settings = (sec.settings || {}) as Record<string, any>;
    if (typeof settings.raw_html === "string" && settings.raw_html.trim()) {
      rawHtmlParts.push(settings.raw_html);
    }
    if (typeof settings.raw_css === "string" && settings.raw_css.trim()) {
      rawCssParts.push(settings.raw_css);
    }
    if (
      settings.simulation_data &&
      typeof settings.simulation_data === "object"
    ) {
      Object.assign(defaultSimulationData, settings.simulation_data);
    }
    if (
      settings.photo_overrides &&
      typeof settings.photo_overrides === "object"
    ) {
      Object.entries(settings.photo_overrides).forEach(([k, v]) => {
        if (typeof v === "string" && v.trim()) {
          templatePhotoOverrides[k] = v.startsWith("data:")
            ? v
            : resolveBackendAssetUrl(v);
        }
      });
    }
    if (settings.map_overrides && typeof settings.map_overrides === "object") {
      Object.assign(templateMapOverrides, settings.map_overrides);
    }
    if (typeof settings.audio_url === "string" && settings.audio_url.trim()) {
      templateAudioUrl = resolveBackendAssetUrl(settings.audio_url);
    }

    (sec.fields || []).forEach((f) => {
      if (f.field_key && typeof f.value === "string") {
        defaultSimulationData[f.field_key] = f.value;
      }
    });

    return {
      id: String(sec.id),
      type: sec.type,
      name: sec.name,
      sort_order: sec.sort_order,
      raw_html: typeof settings.raw_html === "string" ? settings.raw_html : undefined,
      raw_css: typeof settings.raw_css === "string" ? settings.raw_css : undefined,
      settings,
      data: settings,
    };
  });

  // Extract assets (audio, photos, thumbnail)
  let coverFallbackPhoto = "";
  (data.template.assets || []).forEach((asset) => {
    const resolvedUrl = resolveBackendAssetUrl(asset.url);
    if (asset.asset_type === "audio" && !templateAudioUrl) {
      templateAudioUrl = resolvedUrl;
    } else if (asset.asset_type === "photo" && asset.asset_key) {
      templatePhotoOverrides[asset.asset_key] = resolvedUrl;
      if (!coverFallbackPhoto) coverFallbackPhoto = resolvedUrl;
    } else if (asset.asset_type === "thumbnail" && !coverFallbackPhoto) {
      coverFallbackPhoto = resolvedUrl;
    }
  });

  // Merge partner's saved builder_state overrides on top of template defaults
  const bs = data.builder_state || {};
  const simulationData: Record<string, string> = {
    ...defaultSimulationData,
    ...(bs.simulation_data || {}),
  };

  const photoOverrides: Record<string, string> = { ...templatePhotoOverrides };
  if (bs.photo_overrides && typeof bs.photo_overrides === "object") {
    Object.entries(bs.photo_overrides).forEach(([k, v]) => {
      if (typeof v === "string" && v.trim()) {
        photoOverrides[k] =
          v.startsWith("data:") || v.startsWith("http")
            ? v
            : resolveBackendAssetUrl(v);
      }
    });
  }

  const heroCoverImage =
    photoOverrides.photo_1 ||
    Object.values(photoOverrides).find((v) => typeof v === "string" && v.trim().length > 0) ||
    coverFallbackPhoto ||
    "";

  const mapOverrides: Record<string, string> = {
    ...templateMapOverrides,
    ...(bs.map_overrides || {}),
  };

  const audioUrl =
    (bs.audio_url ? resolveBackendAssetUrl(bs.audio_url) : "") ||
    templateAudioUrl;

  const templateObj = {
    id: data.template.id || 0,
    name: data.template.name,
    slug: data.template.slug,
    combinedRawHtml: rawHtmlParts.join("\n"),
    combinedRawCss: rawCssParts.join("\n"),
    sections: normalizedSections,
    defaultSimulationData: simulationData,
    photoOverrides,
    mapOverrides,
    audioUrl,
  };

  return {
    templateObj,
    simulationData,
    photoOverrides,
    mapOverrides,
    audioUrl,
    heroCoverImage,
  };
}

function formatEditorialEventDate(rawDate?: string | null): string {
  if (!rawDate) return "";
  const parsed = new Date(rawDate.length === 10 ? `${rawDate}T00:00:00` : rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  return `${dd} · ${mm} · ${yyyy}`;
}

export function PublicInvitationView({ slug }: PublicInvitationViewProps) {
  const searchParams = useSearchParams();
  const guestNameParam = (searchParams.get("to") || "").trim();

  const [data, setData] = useState<PublicInvitationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    kind: "not_found" | "expired" | "error";
    title?: string;
    message: string;
  } | null>(null);

  // Interactive RSVP & Guestbook Drawer
  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [rsvpName, setRsvpName] = useState(guestNameParam);
  const [rsvpStatus, setRsvpStatus] = useState<"attending" | "not_attending">(
    "attending"
  );
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [isSubmittingRsvp, setIsSubmittingRsvp] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [guestbookMessages, setGuestbookMessages] = useState<
    Array<{ id: number; guest_name: string; message: string; created_at: string }>
  >([]);

  useEffect(() => {
    if (guestNameParam) setRsvpName(guestNameParam);
  }, [guestNameParam]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setErrorState(null);
      try {
        const res = await getPublicInvitationBySlugApi(slug, controller.signal);
        if (!active) return;
        setData(res);
        getPublicGuestbookApi(slug)
          .then((msgs) => {
            if (active) setGuestbookMessages(msgs);
          })
          .catch(() => {});
      } catch (err) {
        if (controller.signal.aborted || !active) return;
        if (err instanceof ApiError && err.status === 410) {
          setErrorState({
            kind: "expired",
            message: err.message || "Masa aktif undangan ini telah berakhir.",
          });
        } else if (err instanceof ApiError && err.status === 404) {
          setErrorState({
            kind: "not_found",
            message:
              "Undangan tidak ditemukan atau belum berstatus Published.",
          });
        } else {
          setErrorState({
            kind: "error",
            message:
              err instanceof Error
                ? err.message
                : "Gagal memuat halaman undangan.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [slug]);

  const built = useMemo(
    () => (data ? buildPublicTemplateObject(data) : null),
    [data]
  );

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpError("Nama tamu wajib diisi.");
      return;
    }
    setIsSubmittingRsvp(true);
    setRsvpError(null);
    try {
      await submitPublicRsvpApi(slug, {
        name: rsvpName.trim(),
        attendance_status: rsvpStatus,
        number_of_guests: rsvpStatus === "attending" ? rsvpGuests : 0,
        message: rsvpMessage.trim() || undefined,
      });

      if (rsvpMessage.trim()) {
        try {
          await submitPublicGuestbookApi(slug, {
            guest_name: rsvpName.trim(),
            message: rsvpMessage.trim(),
          });
          const refreshed = await getPublicGuestbookApi(slug);
          setGuestbookMessages(refreshed);
        } catch {
          // guestbook is optional
        }
      }

      setRsvpSubmitted(true);
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : "Gagal mengirim konfirmasi RSVP."
      );
    } finally {
      setIsSubmittingRsvp(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#FAF6F0] flex flex-col items-center justify-center gap-3 p-6 text-[#24140B]">
        <Loader2 size={28} className="animate-spin text-[#F5A638]" />
        <p className="text-sm font-medium text-[#5A3D28]">
          Memuat undangan digital...
        </p>
      </div>
    );
  }

  if (errorState || !data || !built) {
    return (
      <div className="min-h-screen w-full bg-[#FAF6F0] flex items-center justify-center p-6 text-[#24140B]">
        <div className="max-w-md w-full bg-white rounded-[10px] border border-[#E5DCD0] p-8 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#FEF3DC] text-[#8A5A12] font-bold text-base flex items-center justify-center mx-auto">
            {errorState?.kind === "expired" ? "EXP" : "!"}
          </div>
          <h1 className="font-serif text-xl font-bold">
            {errorState?.kind === "expired"
              ? "Undangan Telah Berakhir"
              : "Undangan Tidak Ditemukan"}
          </h1>
          <p className="text-xs text-[#6F6257] leading-relaxed">
            {errorState?.message ||
              "Link undangan tidak valid atau belum dipublikasikan oleh pemilik undangan."}
          </p>
          <p className="text-[11px] font-mono text-[#9A8B7C] pt-1">
            /{slug}
          </p>
        </div>
      </div>
    );
  }

  const isElementor = hasElementorRawHtml(
    built.templateObj as unknown as LocalDesignerTemplate
  );
  const isProBuiltIn =
    !isElementor && isProTemplateSlug(data.template.slug || "");
  const formattedEventDate = formatEditorialEventDate(data.event?.date);

  const invitationStreamContent = isElementor ? (
    <UnifiedTemplatePreview
      template={built.templateObj}
      device="mobile"
      simulationData={built.simulationData}
      photoOverrides={built.photoOverrides}
      mapOverrides={built.mapOverrides}
      videoGreetingMode={
        data.invitation.video_greeting_enabled ? "active" : "disabled"
      }
      audioUrl={built.audioUrl}
      autoPlayAudio={true}
      interactiveContentEditing={false}
      className="w-full h-full bg-white p-0"
    />
  ) : isProBuiltIn ? (
    <div className="w-full h-full overflow-y-auto bg-white">
      <ProTemplateInvitation
        themeSlug={data.template.slug as ProTemplateSlug}
      />
    </div>
  ) : (
    <UnifiedTemplatePreview
      template={built.templateObj}
      device="mobile"
      simulationData={built.simulationData}
      photoOverrides={built.photoOverrides}
      mapOverrides={built.mapOverrides}
      videoGreetingMode={
        data.invitation.video_greeting_enabled ? "active" : "disabled"
      }
      audioUrl={built.audioUrl}
      autoPlayAudio={true}
      interactiveContentEditing={false}
      className="w-full h-full bg-white p-0"
    />
  );

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#1D1511] relative flex flex-col lg:flex-row">
      {/* ================================================================= */}
      {/* DESKTOP LEFT PANEL (>= 1024px): Fixed Full-Bleed Editorial Cover  */}
      {/* ================================================================= */}
      <aside className="hidden lg:flex relative flex-1 h-full overflow-hidden bg-[#241812] select-none">
        {built.heroCoverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={built.heroCoverImage}
            alt={data.invitation.title}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 30% 25%, #5A3D28 0%, #2D1C15 55%, #170F0B 100%)",
            }}
          />
        )}

        {/* Cinematic dark gradient for crisp editorial typography */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

        {/* Editorial Hero Overlay */}
        <div className="relative z-10 mt-auto w-full p-10 xl:p-14 text-center flex flex-col items-center justify-end gap-3 text-white">
          <p className="text-[11px] xl:text-xs font-semibold uppercase tracking-[0.32em] text-[#F5D9A6]">
            THE WEDDING OF
          </p>

          <h1 className="font-serif text-4xl xl:text-5xl font-bold tracking-tight leading-tight drop-shadow-md max-w-xl">
            {data.invitation.title}
          </h1>

          {formattedEventDate && (
            <p className="text-sm xl:text-base font-medium tracking-[0.28em] text-white/90 mt-1">
              {formattedEventDate}
            </p>
          )}

          {data.event?.location && (
            <p className="text-xs text-white/75 tracking-wide max-w-md">
              {data.event.location}
            </p>
          )}

          {guestNameParam && (
            <div className="mt-4 px-5 py-2.5 rounded-full bg-black/45 border border-white/20 backdrop-blur-md text-xs text-white/90">
              Kepada Yth.{" "}
              <span className="font-bold text-[#F5A638]">{guestNameParam}</span>
            </div>
          )}
        </div>
      </aside>

      {/* ================================================================= */}
      {/* TABLET BACKDROP (768px - 1023px): Blurred Cover Behind Center Col */}
      {/* ================================================================= */}
      {built.heroCoverImage && (
        <div className="hidden md:block lg:hidden absolute inset-0 overflow-hidden pointer-events-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={built.heroCoverImage}
            alt=""
            className="w-full h-full object-cover scale-110 blur-xl brightness-[0.4]"
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* MAIN SCROLLABLE INVITATION COLUMN                                 */}
      {/* Mobile: 100% full-bleed | Tablet: centered 460px | Desktop: right */}
      {/* ================================================================= */}
      <main className="relative z-10 w-full md:w-[460px] lg:w-[440px] xl:w-[470px] md:mx-auto lg:mx-0 shrink-0 h-full bg-white shadow-[0_0_50px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden">
        {/* Mobile & Tablet Personalized Guest Banner when ?to=... is present */}
        {guestNameParam && (
          <div className="lg:hidden bg-[#2D1C15] text-[#FCE9C8] text-center py-2 px-4 text-xs font-medium shrink-0">
            Kepada Yth.{" "}
            <span className="font-bold text-[#F5A638]">{guestNameParam}</span>
          </div>
        )}

        <div className="flex-1 min-h-0 w-full relative overflow-hidden">
          {invitationStreamContent}
        </div>

        {/* Floating RSVP & Ucapan Button anchored cleanly inside the invitation column */}
        <button
          type="button"
          onClick={() => setIsRsvpOpen(true)}
          className="absolute bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2D1C15] hover:bg-[#3F281E] text-[#FCE9C8] border border-[#F5A638]/60 shadow-lg text-xs font-bold transition-transform hover:scale-105 cursor-pointer"
        >
          <MessageSquareHeart size={15} className="text-[#F5A638]" />
          <span>RSVP &amp; Ucapan</span>
        </button>
      </main>

      {/* RSVP & Guestbook Modal */}
      {isRsvpOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setIsRsvpOpen(false)}
        >
          <div
            className="bg-white rounded-[10px] border border-[#E5DCD0] max-w-md w-full max-h-[88vh] overflow-y-auto p-6 space-y-4 shadow-2xl text-[#24140B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg font-bold">
                  Konfirmasi Kehadiran & Ucapan
                </h2>
                <p className="text-xs text-[#6F6257] mt-0.5">
                  {data.invitation.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRsvpOpen(false)}
                className="text-[#8C7D70] hover:text-[#24140B] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {rsvpSubmitted ? (
              <div className="rounded-[8px] bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2">
                <CheckCircle2
                  size={28}
                  className="text-emerald-600 mx-auto"
                />
                <p className="text-sm font-bold text-emerald-900">
                  Terima kasih atas konfirmasi Anda!
                </p>
                <p className="text-xs text-emerald-800">
                  Data RSVP dan ucapan Anda sudah tercatat.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitRsvp} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Nama Tamu
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Masukkan nama lengkap Anda"
                    className="w-full rounded-[6px] border border-[#DDD3C7] px-3 py-2 text-xs focus:outline-none focus:border-[#3B2111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Konfirmasi Kehadiran
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("attending")}
                      className={`py-2 px-3 rounded-[6px] border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                        rsvpStatus === "attending"
                          ? "bg-[#3B2111] text-white border-[#3B2111]"
                          : "bg-white text-[#5A4B40] border-[#DDD3C7]"
                      }`}
                    >
                      <UserCheck size={13} />
                      <span>Hadir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("not_attending")}
                      className={`py-2 px-3 rounded-[6px] border text-xs font-semibold cursor-pointer ${
                        rsvpStatus === "not_attending"
                          ? "bg-[#3B2111] text-white border-[#3B2111]"
                          : "bg-white text-[#5A4B40] border-[#DDD3C7]"
                      }`}
                    >
                      Tidak Hadir
                    </button>
                  </div>
                </div>

                {rsvpStatus === "attending" && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Jumlah Tamu
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={rsvpGuests}
                      onChange={(e) =>
                        setRsvpGuests(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full rounded-[6px] border border-[#DDD3C7] px-3 py-2 text-xs focus:outline-none focus:border-[#3B2111]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Ucapan & Doa
                  </label>
                  <textarea
                    rows={3}
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                    placeholder="Tuliskan doa dan ucapan terbaik..."
                    className="w-full rounded-[6px] border border-[#DDD3C7] px-3 py-2 text-xs focus:outline-none focus:border-[#3B2111] resize-none"
                  />
                </div>

                {rsvpError && (
                  <p className="text-xs text-red-600 font-medium">{rsvpError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingRsvp}
                  className="w-full py-2.5 px-4 rounded-[6px] bg-[#F5A638] hover:bg-[#E49424] text-[#24140B] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingRsvp ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Send size={13} />
                  )}
                  <span>Kirim Konfirmasi</span>
                </button>
              </form>
            )}

            {guestbookMessages.length > 0 && (
              <div className="pt-3 border-t border-[#EFE8DE] space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D70]">
                  Ucapan Terbaru ({guestbookMessages.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {guestbookMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-[6px] bg-[#FAF6F0] border border-[#EAE0D3] p-2.5 text-xs"
                    >
                      <p className="font-bold text-[#24140B]">
                        {msg.guest_name}
                      </p>
                      <p className="text-[#5A4B40] mt-0.5">{msg.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
