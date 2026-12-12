import React from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { PriorityOption, QuickPreset } from '../types';
import { QUICK_PRESETS, formatRupiahInput } from '../utils/marketplace';

interface SearchCardProps {
  query: string;
  budget: string;
  priority: PriorityOption;
  isLoading: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onQueryChange: (value: string) => void;
  onBudgetChange: (value: string) => void;
  onPriorityChange: (value: PriorityOption) => void;
  onSubmit: (e: React.FormEvent) => void;
  onPresetClick: (preset: QuickPreset) => void;
}

const PRIORITIES: PriorityOption[] = ['Value Terbaik', 'Paling Murah', 'Paling Awet'];

export default function SearchCard({
  query,
  budget,
  priority,
  isLoading,
  inputRef,
  onQueryChange,
  onBudgetChange,
  onPriorityChange,
  onSubmit,
  onPresetClick,
}: SearchCardProps) {
  return (
    <section
      id="cari-produk"
      aria-label="Formulir pencarian produk"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs"
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {/* Main Query Input */}
        <div>
          <label
            htmlFor="product-query"
            className="block text-sm font-semibold text-slate-900 mb-2"
          >
            Mau cari barang apa?
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="product-query"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Contoh: Rice cooker mini hemat listrik untuk anak kos"
              disabled={isLoading}
              maxLength={260}
              className="w-full h-13 pl-12 pr-11 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-xl transition-colors focus:bg-white focus:border-emerald-600 focus:outline-none focus:ring-3 focus:ring-emerald-600/15 disabled:opacity-60"
            />
            {query.length > 0 && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange('');
                  inputRef.current?.focus();
                }}
                aria-label="Hapus kata kunci"
                className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Budget + Priority + Submit Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Optional Budget */}
          <div className="lg:col-span-3">
            <label
              htmlFor="budget-input"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Budget Maksimal <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 select-none">
                Rp
              </span>
              <input
                id="budget-input"
                type="text"
                inputMode="numeric"
                value={budget}
                onChange={(e) => onBudgetChange(formatRupiahInput(e.target.value))}
                placeholder="300.000"
                disabled={isLoading}
                className="w-full h-11 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 tabular-nums bg-slate-50/70 border border-slate-200 rounded-xl transition-colors focus:bg-white focus:border-emerald-600 focus:outline-none focus:ring-3 focus:ring-emerald-600/15 disabled:opacity-60"
              />
            </div>
          </div>

          {/* Priority Segmented Control */}
          <div className="lg:col-span-5">
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Prioritas Analisis
            </span>
            <div
              role="radiogroup"
              aria-label="Prioritas analisis produk"
              className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl h-11"
            >
              {PRIORITIES.map((option) => {
                const isActive = priority === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    disabled={isLoading}
                    onClick={() => onPriorityChange(option)}
                    className={`h-full px-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-60 ${
                      isActive
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Submit CTA */}
          <div className="lg:col-span-4">
            <button
              type="submit"
              disabled={isLoading || query.trim().length < 2}
              className="w-full h-11 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Menganalisis...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cari &amp; Bandingkan dengan AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Quick Clickable Presets */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <p className="text-xs font-medium text-slate-500 mb-3">
          Coba pencarian populer sekali klik:
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.query}
              type="button"
              disabled={isLoading}
              onClick={() => onPresetClick(preset)}
              className="min-h-10 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
