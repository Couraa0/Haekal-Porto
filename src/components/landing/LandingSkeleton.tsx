import React from 'react';

const CONTAINER = 'mx-auto w-full max-w-[1040px] px-6 sm:px-10 md:px-12';

export const LandingSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-white animate-pulse overflow-x-clip">
      {/* Floating Capsule Navbar Skeleton */}
      <header className="fixed top-0 inset-x-0 z-40 pt-3.5 sm:pt-5">
        <div className={CONTAINER}>
          <div className="flex h-13 sm:h-14 items-center justify-between rounded-full border border-slate-200/75 bg-white/90 px-3 sm:px-4 shadow-xs backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-emerald-100" />
              <div className="h-4 w-24 sm:w-28 rounded-full bg-slate-200" />
            </div>
            <div className="hidden md:flex items-center gap-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-7 w-16 rounded-full bg-slate-100" />
              ))}
            </div>
            <div className="h-8 w-9 md:w-28 rounded-full bg-slate-200" />
          </div>
        </div>
      </header>

      {/* Hero Section Skeleton */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className={CONTAINER}>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
              <div className="mx-auto lg:mx-0 h-7 w-52 sm:w-64 rounded-full bg-emerald-50 border border-emerald-100" />
              <div className="space-y-3">
                <div className="mx-auto lg:mx-0 h-5 w-56 rounded-full bg-slate-200" />
                <div className="mx-auto lg:mx-0 h-9 sm:h-11 w-full max-w-lg rounded-2xl bg-slate-200" />
                <div className="mx-auto lg:mx-0 h-9 sm:h-11 w-4/5 max-w-md rounded-2xl bg-slate-200" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="mx-auto lg:mx-0 h-4 w-full max-w-lg rounded-full bg-slate-100" />
                <div className="mx-auto lg:mx-0 h-4 w-5/6 max-w-md rounded-full bg-slate-100" />
              </div>
              <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1">
                <div className="h-11 w-40 rounded-full bg-slate-200" />
                <div className="h-11 w-36 rounded-full bg-slate-100" />
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="mx-auto aspect-[4/4.4] max-w-[260px] sm:max-w-[310px] lg:max-w-[340px] rounded-[2rem] bg-[#F4FAF7] border border-slate-200/70" />
            </div>
          </div>

          {/* Unified Stats Strip Skeleton */}
          <div className="mt-14 sm:mt-16 rounded-[28px] border border-slate-200/70 bg-[#FAFAFA] p-6 sm:p-8">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center space-y-2">
                  <div className="h-7 w-20 rounded-xl bg-slate-200" />
                  <div className="h-3.5 w-28 rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Section Skeleton */}
      <section className="py-16 sm:py-24">
        <div className={`${CONTAINER} space-y-10`}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5 space-y-3">
              <div className="h-6 w-28 rounded-full bg-emerald-50" />
              <div className="h-8 w-4/5 rounded-2xl bg-slate-200" />
            </div>
            <div className="lg:col-span-7 space-y-2.5">
              <div className="h-4 w-full rounded-full bg-slate-100" />
              <div className="h-4 w-11/12 rounded-full bg-slate-100" />
              <div className="h-4 w-4/5 rounded-full bg-slate-100" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-[26px] border border-slate-200/65 bg-[#F8FAF9] p-6 space-y-3"
              >
                <div className="h-10 w-10 rounded-2xl bg-white border border-slate-200/60" />
                <div className="h-5 w-2/3 rounded-full bg-slate-200" />
                <div className="h-3.5 w-full rounded-full bg-slate-100" />
                <div className="h-3.5 w-4/5 rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
