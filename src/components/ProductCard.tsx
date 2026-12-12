import { AlertTriangle, Check } from 'lucide-react';
import { ProductRecommendation } from '../types';
import {
  buildShopeeUrl,
  buildTikTokShopUrl,
  buildTokopediaUrl,
} from '../utils/marketplace';

interface ProductCardProps {
  product: ProductRecommendation;
  maxBudget?: number;
}

function getScoreBarColor(score: number): string {
  if (score >= 85) return 'bg-emerald-600';
  if (score >= 70) return 'bg-indigo-600';
  return 'bg-amber-500';
}

function getScoreTextColor(score: number): string {
  if (score >= 85) return 'text-emerald-700';
  if (score >= 70) return 'text-indigo-700';
  return 'text-amber-700';
}

export default function ProductCard({ product, maxBudget }: ProductCardProps) {
  const tokopediaUrl = buildTokopediaUrl(product.search_keyword, maxBudget);
  const shopeeUrl = buildShopeeUrl(product.search_keyword, maxBudget);
  const tiktokUrl = buildTikTokShopUrl(product.search_keyword);

  const hasFlagHeader = product.is_winner || product.is_cheapest;

  return (
    <article
      className={`flex flex-col bg-white rounded-2xl border transition-transform duration-200 hover:-translate-y-0.5 ${
        product.is_winner
          ? 'border-emerald-500 ring-1 ring-emerald-500/20'
          : 'border-slate-200/90'
      }`}
    >
      {/* Top Status Strip (only when Winner or Cheapest) */}
      {hasFlagHeader && (
        <div
          className={`px-5 py-2.5 rounded-t-2xl border-b flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold ${
            product.is_winner
              ? 'bg-emerald-50/80 border-emerald-100 text-emerald-800'
              : 'bg-indigo-50/70 border-indigo-100 text-indigo-800'
          }`}
        >
          {product.is_winner && <span>🏆 Pilihan Terbaik</span>}
          {product.is_winner && product.is_cheapest && (
            <span className="text-emerald-400" aria-hidden="true">·</span>
          )}
          {product.is_cheapest && <span>💰 Termurah</span>}
        </div>
      )}

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1">
        {/* Title & Positioning */}
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 leading-snug">
            {product.name}
          </h3>
          <p className="text-xs font-medium text-indigo-700">
            {product.best_for}
          </p>
        </div>

        {/* Price */}
        <div className="mt-4 pb-4 border-b border-slate-100">
          <p className="text-xs text-slate-500 mb-0.5">Estimasi Harga</p>
          <p className="text-base font-bold text-slate-900 font-mono tabular-nums">
            {product.price_range}
          </p>
        </div>

        {/* Value Score Bar */}
        <div className="mt-4 pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-700">Value Score</span>
            <span
              className={`font-mono font-bold tabular-nums ${getScoreTextColor(
                product.value_score
              )}`}
            >
              {product.value_score}/100
            </span>
          </div>
          <div
            className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={product.value_score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Value Score ${product.value_score} dari 100`}
          >
            <div
              className={`h-full rounded-full ${getScoreBarColor(product.value_score)}`}
              style={{ width: `${Math.min(100, Math.max(0, product.value_score))}%` }}
            />
          </div>
        </div>

        {/* Pros */}
        <div className="mt-4 space-y-2">
          <h4 className="text-xs font-semibold text-emerald-800">Kelebihan</h4>
          <ul className="space-y-2">
            {product.pros.map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <Check
                  className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Red Flags */}
        <div className="mt-5 space-y-2">
          <h4 className="text-xs font-semibold text-amber-800">
            Red Flags &amp; Catatan Pembeli
          </h4>
          <ul className="space-y-2">
            {product.red_flags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <AlertTriangle
                  className="h-4 w-4 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3 Aligned Marketplace Buttons */}
        <div className="mt-auto pt-6 grid grid-cols-3 gap-1.5">
          <a
            href={tokopediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cari ${product.name} di Tokopedia`}
            className="h-10 px-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-xl transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1"
          >
            Tokopedia
          </a>
          <a
            href={shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cari ${product.name} di Shopee`}
            className="h-10 px-1.5 bg-[#EE4D2D] hover:bg-[#D73C1E] text-white text-[11px] font-semibold rounded-xl transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1"
          >
            Shopee
          </a>
          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cari ${product.name} di TikTok Shop`}
            className="h-10 px-1.5 bg-slate-900 hover:bg-black text-white text-[11px] font-semibold rounded-xl transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-1"
          >
            TikTok Shop
          </a>
        </div>
      </div>
    </article>
  );
}
