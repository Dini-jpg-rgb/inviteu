export default function PublicCatalogIncompleteLinkPage() {
  return (
    <div className="min-h-screen bg-[#f6efe6] flex items-center justify-center p-6">
      <div className="bg-white border border-[#ece4da] rounded-[4px] p-8 max-w-md w-full text-center space-y-2">
        <h1 className="font-serif text-xl font-bold text-[#24140b]">
          Link Katalog Tidak Lengkap
        </h1>
        <p className="text-xs text-[#7c6f65] leading-relaxed">
          Gunakan link katalog lengkap yang dibagikan oleh Partner (format:{" "}
          <span className="font-mono">/katalog/&lt;partner_id&gt;/&lt;slug-katalog&gt;</span>
          ).
        </p>
      </div>
    </div>
  );
}
