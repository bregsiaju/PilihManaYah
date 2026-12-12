import { Loader2 } from 'lucide-react';

export default function LoadingSkeleton() {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      {/* Status Banner */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
        <div>
          <p className="text-base font-bold text-slate-900">
            AI sedang menganalisis produk terbaik untukmu...
          </p>
          <p className="text-sm text-slate-500 mt-0.5">
            Menyaring merek populer di Tokopedia &amp; Shopee, menghitung Value Score, dan memeriksa keluhan pembeli.
          </p>
        </div>
      </div>

      {/* Winner Skeleton */}
      <div className="bg-slate-900/95 rounded-2xl p-6 sm:p-8 animate-pulse">
        <div className="h-3.5 w-36 bg-slate-700 rounded mb-4" />
        <div className="h-7 w-2/3 max-w-md bg-slate-700 rounded mb-3" />
        <div className="h-4 w-full max-w-xl bg-slate-800 rounded mb-2" />
        <div className="h-4 w-4/5 max-w-lg bg-slate-800 rounded" />
      </div>

      {/* Comparison Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4"
          >
            <div className="space-y-2">
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-3.5 w-1/2 bg-slate-100 rounded" />
            </div>
            <div className="h-6 w-2/3 bg-slate-200 rounded" />
            <div className="h-2 w-full bg-slate-100 rounded-full" />
            <div className="space-y-2 pt-2">
              <div className="h-3.5 w-full bg-slate-100 rounded" />
              <div className="h-3.5 w-5/6 bg-slate-100 rounded" />
              <div className="h-3.5 w-4/5 bg-slate-100 rounded" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-4">
              <div className="h-10 bg-slate-100 rounded-xl" />
              <div className="h-10 bg-slate-100 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
