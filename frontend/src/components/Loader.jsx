export const PageLoader = ({ label = 'Loading workspace...' }) => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-[#64748B]">
    <div className="h-8 w-8 rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] animate-spin" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const SkeletonCardGrid = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-xl border border-[#E2E8F0] bg-white p-5 animate-pulse"
      >
        <div className="flex items-start gap-3.5">
          <div className="h-12 w-12 rounded-full bg-slate-200 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
        </div>
        <div className="mt-4 space-y-2.5 pt-4 border-t border-slate-100">
          <div className="h-3 w-2/3 rounded bg-slate-100" />
          <div className="h-3 w-5/6 rounded bg-slate-100" />
          <div className="h-3 w-1/2 rounded bg-slate-100" />
        </div>
        <div className="mt-4 flex justify-between items-center">
          <div className="h-6 w-20 rounded-full bg-slate-100" />
          <div className="h-8 w-24 rounded-lg bg-slate-200" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonTable = ({ rows = 6 }) => (
  <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden animate-pulse">
    <div className="h-11 bg-slate-50 border-b border-[#E2E8F0]" />
    <div className="divide-y divide-[#E2E8F0]">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="px-5 py-4 flex items-center gap-4">
          <div className="h-9 w-9 rounded-full bg-slate-200 shrink-0" />
          <div className="flex-1 grid grid-cols-4 gap-4">
            <div className="h-4 rounded bg-slate-200" />
            <div className="h-4 rounded bg-slate-100" />
            <div className="h-4 rounded bg-slate-100" />
            <div className="h-4 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonStats = () => (
  <div className="space-y-6 animate-pulse">
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="h-8 w-16 rounded bg-slate-200" />
          <div className="h-2.5 w-32 rounded bg-slate-100" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 h-72 rounded-xl border border-[#E2E8F0] bg-white" />
      <div className="lg:col-span-5 h-72 rounded-xl border border-[#E2E8F0] bg-white" />
    </div>
  </div>
);

export default PageLoader;
