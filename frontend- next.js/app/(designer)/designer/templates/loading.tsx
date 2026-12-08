export default function TemplatesLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E4DDD4]">
        <div className="space-y-1.5">
          <div className="h-6 w-48 rounded bg-[#E4DDD4]" />
          <div className="h-3.5 w-64 rounded bg-[#ECE6DE]" />
        </div>
        <div className="h-9 w-36 rounded-md bg-[#E4DDD4]" />
      </div>

      <div className="flex flex-wrap lg:flex-nowrap items-center gap-2">
        <div className="h-9 flex-1 min-w-[180px] rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-9 w-64 rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-9 w-36 rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-9 w-36 rounded-md bg-white border border-[#E4DDD4]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-md bg-white border border-[#E4DDD4] p-2.5 space-y-2"
          >
            <div className="aspect-[4/3] rounded bg-[#ECE7E0]" />
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-24 rounded bg-[#E4DDD4]" />
              <div className="h-4 w-11 rounded bg-[#FAF1E2]" />
            </div>
            <div className="h-3 w-20 rounded bg-[#EFEAE2]" />
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <div className="h-7 rounded bg-[#EFEAE2]" />
              <div className="h-7 rounded bg-[#FCE2B4]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
