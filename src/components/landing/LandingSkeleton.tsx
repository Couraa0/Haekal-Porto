import React from 'react';

export const LandingSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-white animate-pulse">
      {/* Sticky Navbar Skeleton */}
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100" />
            <div className="h-5 w-36 rounded-md bg-slate-200" />
          </div>
          <div className="hidden md:flex items-center gap-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-4 w-20 rounded bg-slate-200" />
            ))}
          </div>
          <div className="h-10 w-32 rounded-xl bg-emerald-100" />
        </div>
      </header>

      {/* Hero Section Skeleton */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="h-8 w-64 rounded-full bg-emerald-50 border border-emerald-100" />
              <div className="space-y-3">
                <div className="h-6 w-48 rounded bg-slate-200" />
                <div className="h-11 w-full max-w-xl rounded-lg bg-slate-200" />
                <div className="h-11 w-4/5 rounded-lg bg-slate-200" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-4 w-full max-w-xl rounded bg-slate-100" />
                <div className="h-4 w-5/6 max-w-lg rounded bg-slate-100" />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <div className="h-12 w-40 rounded-xl bg-emerald-200" />
                <div className="h-12 w-36 rounded-xl bg-slate-200" />
                <div className="h-12 w-36 rounded-xl bg-slate-100" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="mx-auto aspect-[4/4.4] max-w-md rounded-3xl bg-emerald-50 border border-emerald-100" />
            </div>
          </div>

          {/* 4 Metric Cards Skeleton */}
          <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-emerald-100 bg-[#F4FAF7] p-6 space-y-3"
              >
                <div className="h-8 w-24 rounded bg-emerald-200/70" />
                <div className="h-4 w-36 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section Skeleton */}
      <section className="bg-[#F4FAF7] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <div className="h-6 w-36 rounded-full bg-emerald-100" />
            <div className="h-9 w-3/4 rounded-lg bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-200/80" />
            <div className="h-4 w-5/6 rounded bg-slate-200/80" />
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-emerald-100 bg-white p-6 space-y-3"
              >
                <div className="h-5 w-1/2 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-4/5 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skills Section Skeleton */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-3 text-center max-w-2xl mx-auto">
            <div className="h-6 w-40 mx-auto rounded-full bg-emerald-100" />
            <div className="h-8 w-80 mx-auto rounded-lg bg-slate-200" />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="h-6 w-56 rounded bg-slate-200" />
                <div className="space-y-2.5">
                  <div className="h-10 w-full rounded-xl bg-slate-100" />
                  <div className="h-10 w-full rounded-xl bg-slate-100" />
                  <div className="h-10 w-full rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline & Case Studies Skeleton */}
      <section className="bg-[#F4FAF7] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-emerald-100 bg-white p-6 space-y-3"
            >
              <div className="h-5 w-44 rounded bg-emerald-100" />
              <div className="h-6 w-64 rounded bg-slate-200" />
              <div className="h-16 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="h-48 bg-emerald-50" />
              <div className="p-6 space-y-3">
                <div className="h-5 w-28 rounded-full bg-emerald-100" />
                <div className="h-6 w-full rounded bg-slate-200" />
                <div className="h-12 w-full rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
