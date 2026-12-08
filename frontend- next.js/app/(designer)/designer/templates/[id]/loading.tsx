export default function TemplateDetailLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-4 w-44 rounded bg-[#E4DDD4]" />
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E4DDD4]">
        <div className="space-y-1.5">
          <div className="h-6 w-52 rounded bg-[#E4DDD4]" />
          <div className="h-3.5 w-64 rounded bg-[#ECE6DE]" />
        </div>
        <div className="h-9 w-48 rounded-md bg-[#E4DDD4]" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(360px,1.15fr)_minmax(0,1.85fr)]">
        <div className="h-[500px] rounded-md bg-white border border-[#E4DDD4]" />
        <div className="h-[580px] rounded-md bg-white border border-[#E4DDD4]" />
      </div>
    </div>
  );
}
