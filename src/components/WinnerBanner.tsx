import { ExternalLink, Trophy } from 'lucide-react';
import { ProductAnalysisResponse } from '../types';
import {
  buildShopeeUrl,
  buildTikTokShopUrl,
  buildTokopediaUrl,
} from '../utils/marketplace';

interface WinnerBannerProps {
  analysis: ProductAnalysisResponse;
  maxBudget?: number;
}

export default function WinnerBanner({ analysis, maxBudget }: WinnerBannerProps) {
  const winnerProduct =
    analysis.products.find((p) => p.is_winner) || analysis.products[0];

  if (!winnerProduct) return null;

  const tokopediaUrl = buildTokopediaUrl(winnerProduct.search_keyword, maxBudget);
  const shopeeUrl = buildShopeeUrl(winnerProduct.search_keyword, maxBudget);
  const tiktokUrl = buildTikTokShopUrl(winnerProduct.search_keyword);

  return (
    <section
      aria-label="Rekomendasi pemenang utama"
      className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6"
    >
      {/* Winner Details */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-emerald-400">
          <span className="inline-flex items-center gap-1.5">
            <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pilihan Terbaik AI</span>
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="text-slate-300 font-medium">{winnerProduct.best_for}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
          {analysis.winner_name}
        </h2>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          {analysis.winner_reason}
        </p>

        <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="font-mono font-semibold text-white tabular-nums">
            {winnerProduct.price_range}
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="text-emerald-300 font-semibold font-mono tabular-nums">
            Value Score {winnerProduct.value_score}/100
          </span>
        </div>
      </div>

      {/* 3 Aligned Marketplace Actions */}
      <div className="pt-5 border-t border-slate-800 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a
            href={tokopediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            <span>Tokopedia</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-4 bg-[#EE4D2D] hover:bg-[#DC3F20] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            <span>Shopee</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-4 bg-slate-950 hover:bg-black text-white border border-slate-700 hover:border-slate-500 text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            <span>TikTok Shop</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <p className="text-xs text-slate-400">
          Tips: Link otomatis diurutkan ke <span className="text-slate-200 font-medium">Terlaris</span> tanpa kode affiliate. Saat membuka marketplace, abaikan produk berlabel &ldquo;Ad/Iklan&rdquo; di baris teratas.
        </p>
      </div>
    </section>
  );
}
