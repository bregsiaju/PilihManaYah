import { useState } from 'react';
import { Check, Copy, PlayCircle } from 'lucide-react';
import { ProductRecommendation } from '../types';
import {
  buildBlibliUrl,
  buildShopeeUrl,
  buildTikTokReviewUrl,
  buildTokopediaUrl,
  buildYouTubeReviewUrl,
  formatRupiahInput,
} from '../utils/marketplace';

interface ComparisonLinksProps {
  products: ProductRecommendation[];
  queryTitle?: string;
  winnerReason?: string;
  maxBudget?: number;
}

export default function ComparisonLinks({
  products,
  queryTitle,
  winnerReason,
  maxBudget,
}: ComparisonLinksProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!products || products.length === 0) return null;

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => {
        setCopiedId((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCopyProduct = (product: ProductRecommendation) => {
    const badge = product.is_winner
      ? ' 🏆 Pilihan Terbaik'
      : product.is_cheapest
        ? ' 💰 Termurah'
        : '';
    const lines = [
      `*${product.name}*${badge}`,
      `Harga: ${product.price_range} (Skor: ${product.value_score}/100)`,
      `Cocok untuk: ${product.best_for}`,
      `Review YouTube: ${buildYouTubeReviewUrl(product.search_keyword)}`,
      `Tokopedia: ${buildTokopediaUrl(product.search_keyword, maxBudget)}`,
      `Shopee: ${buildShopeeUrl(product.search_keyword, maxBudget)}`,
    ];
    void copyText(lines.join('\n'), product.name);
  };

  const handleCopyAll = () => {
    const winner = products.find((p) => p.is_winner) || products[0];
    const headerTitle = queryTitle
      ? `*PilihManaYah? — Perbandingan: ${queryTitle}*`
      : '*PilihManaYah? — Ringkasan Perbandingan Produk*';
    const budgetLine = maxBudget
      ? `Budget maksimal: Rp ${formatRupiahInput(String(maxBudget))}`
      : '';

    const itemLines = products.map((product, index) => {
      const tags: string[] = [];
      if (product.is_winner) tags.push('🏆 Pilihan Terbaik');
      if (product.is_cheapest) tags.push('💰 Termurah');
      const tagSuffix = tags.length > 0 ? ` (${tags.join(' · ')})` : '';
      return `${index + 1}. *${product.name}*${tagSuffix}\n   Harga: ${product.price_range} | Value Score: ${product.value_score}/100`;
    });

    const parts = [
      headerTitle,
      budgetLine,
      '',
      ...itemLines,
      '',
      `🏆 *Pemenang AI:* ${winner.name}`,
      winnerReason ? winnerReason : '',
      '',
      'Menurut kamu mending pilih yang mana?',
    ].filter((line, idx, arr) => {
      if (line !== '') return true;
      return idx > 0 && arr[idx - 1] !== '';
    });

    void copyText(parts.join('\n'), '__all__');
  };

  return (
    <section
      id="link-produk"
      aria-label="Cek review nyata dan bagikan pilihan"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 scroll-mt-20"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <PlayCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              🎥 Cek Review Nyata &amp; Bagikan Pilihan
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Tonton ulasan video asli untuk tiap produk pembanding atau salin daftar ini untuk minta pendapat teman.
            </p>
          </div>
        </div>

        {/* Copy Summary for WhatsApp */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleCopyAll}
            className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-1"
          >
            {copiedId === '__all__' ? (
              <>
                <Check className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Ringkasan Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Salin Semua Ringkasan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Rows */}
      <div className="divide-y divide-slate-100">
        {products.map((product, index) => {
          const youtubeUrl = buildYouTubeReviewUrl(product.search_keyword);
          const tiktokReviewUrl = buildTikTokReviewUrl(product.search_keyword);
          const blibliUrl = buildBlibliUrl(product.search_keyword);
          const isCopied = copiedId === product.name;

          return (
            <div
              key={product.name}
              className="py-4 first:pt-5 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              {/* Left: Product Info */}
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="font-mono font-semibold text-slate-400 tabular-nums">
                    0{index + 1}.
                  </span>
                  {product.is_winner && (
                    <span className="font-semibold text-emerald-700">
                      🏆 Pilihan Terbaik
                    </span>
                  )}
                  {product.is_winner && product.is_cheapest && (
                    <span className="text-slate-300" aria-hidden="true">·</span>
                  )}
                  {product.is_cheapest && (
                    <span className="font-semibold text-indigo-700">
                      💰 Termurah
                    </span>
                  )}
                  {(product.is_winner || product.is_cheapest) && (
                    <span className="text-slate-300" aria-hidden="true">·</span>
                  )}
                  <span className="font-mono font-semibold text-slate-700 tabular-nums">
                    {product.price_range}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {product.name}
                </h3>

                <p className="text-xs text-slate-500">{product.best_for}</p>
              </div>

              {/* Right: Review Video Links, Blibli & Copy */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <span>▶️ Review YouTube</span>
                </a>

                <a
                  href={tiktokReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-white border border-slate-200 hover:border-slate-900 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                >
                  <span>📱 Review TikTok</span>
                </a>

                <a
                  href={blibliUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 bg-sky-50 hover:bg-sky-600 text-sky-800 hover:text-white border border-sky-200 hover:border-sky-600 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <span>Blibli ↗</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyProduct(product)}
                  aria-label={`Salin info ${product.name}`}
                  className="h-9 px-3 bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span className="text-emerald-700">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
