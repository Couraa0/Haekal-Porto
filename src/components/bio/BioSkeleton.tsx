import React from 'react';

export const BioSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-bio-halftone animate-pulse">
      {/* Sticky Navbar Skeleton */}
      <div className="sticky top-0 z-30 px-3.5 pt-2.5 pb-1.5">
        <div className="mx-auto flex h-12 max-w-[540px] lg:max-w-[980px] items-center justify-between rounded-full border border-emerald-100 bg-white/90 px-4">
          <div className="flex items-center gap-2">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-5 w-24 rounded-full bg-emerald-100" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-emerald-50" />
            <div className="h-8 w-8 rounded-full bg-emerald-50" />
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="mx-auto max-w-[540px] lg:max-w-[980px] px-3.5 pt-2 pb-10">
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          {/* ID Card Skeleton */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-emerald-100 bg-white p-4 sm:p-5 space-y-4">
              <div className="mx-auto h-1.5 w-12 rounded-full bg-emerald-100" />
              <div className="flex items-center justify-between">
                <div className="h-4 w-20 rounded bg-slate-200" />
                <div className="h-5 w-36 rounded-full bg-emerald-100" />
              </div>
              <div className="flex items-center gap-3.5">
                <div className="h-[92px] w-[76px] shrink-0 rounded-2xl bg-emerald-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-4/5 rounded bg-slate-200" />
                  <div className="h-0.5 w-full bg-emerald-100" />
                  <div className="h-6 w-full rounded-lg bg-emerald-50" />
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="h-10 rounded-xl bg-emerald-100" />
                <div className="h-10 rounded-xl bg-slate-200" />
              </div>
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Main Website Card Skeleton */}
            <div className="h-[92px] rounded-2xl bg-emerald-600/80 p-4 flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-24 rounded-full bg-emerald-400/60" />
                <div className="h-5 w-56 rounded bg-white/70" />
                <div className="h-3.5 w-64 rounded bg-emerald-200/60" />
              </div>
              <div className="h-10 w-10 rounded-xl bg-white/30" />
            </div>

            {/* Official Links Header */}
            <div className="flex items-center justify-between pt-1">
              <div className="h-4 w-28 rounded bg-slate-200" />
              <div className="h-5 w-28 rounded-full bg-emerald-100" />
            </div>

            {/* Links List */}
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white p-3.5"
                >
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-36 rounded bg-slate-200" />
                    <div className="h-3 w-52 rounded bg-slate-100" />
                  </div>
                  <div className="h-7 w-7 rounded-lg bg-slate-100 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
