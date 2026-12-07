export default function DashboardLoading() {
  return (
    <div className="space-y-3.5 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[#E4DDD4]">
        <div className="space-y-1.5">
          <div className="h-6 w-32 rounded bg-[#E4DDD4]" />
          <div className="h-3.5 w-52 rounded bg-[#ECE6DE]" />
        </div>
        <div className="h-8 w-68 rounded-md bg-[#E4DDD4]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr_1fr] gap-3.5">
        <div className="h-36 rounded-md bg-[#361E10]/85" />
        <div className="h-36 rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-36 rounded-md bg-white border border-[#E4DDD4]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="h-24 rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-24 rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-24 rounded-md bg-white border border-[#E4DDD4]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-3.5">
        <div className="h-64 rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-64 rounded-md bg-white border border-[#E4DDD4]" />
      </div>
    </div>
  );
}
