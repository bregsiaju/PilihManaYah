import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import BuyingTips from './components/BuyingTips';
import ComparisonLinks from './components/ComparisonLinks';
import FollowUpBox from './components/FollowUpBox';
import LoadingSkeleton from './components/LoadingSkeleton';
import ProductCard from './components/ProductCard';
import SearchCard from './components/SearchCard';
import TransparencyBadge from './components/TransparencyBadge';
import WinnerBanner from './components/WinnerBanner';
import {
  FollowUpItem,
  PriorityOption,
  ProductAnalysisResponse,
  QuickPreset,
  SortOption,
} from './types';
import { formatRupiahInput, parseBudgetNumber } from './utils/marketplace';

export default function App() {
  const [query, setQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [priority, setPriority] = useState<PriorityOption>('Value Terbaik');

  const [analysis, setAnalysis] = useState<ProductAnalysisResponse | null>(null);
  const [activeQuery, setActiveQuery] = useState('');
  const [activeMaxBudget, setActiveMaxBudget] = useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [isAskingFollowUp, setIsAskingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);

  const runAnalysis = async (
    targetQuery: string,
    targetBudget: string,
    targetPriority: PriorityOption
  ) => {
    const cleanQuery = targetQuery.trim();
    if (cleanQuery.length < 2) return;

    const parsedMaxBudget = parseBudgetNumber(targetBudget);

    setIsLoading(true);
    setError(null);
    setFollowUps([]);
    setFollowUpError(null);
    setSortBy('recommended');
    setActiveQuery(cleanQuery);
    setActiveMaxBudget(parsedMaxBudget);

    try {
      const formattedBudget = parsedMaxBudget
        ? `Rp ${formatRupiahInput(String(parsedMaxBudget))}`
        : '';

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: cleanQuery,
          budget: formattedBudget,
          maxBudget: parsedMaxBudget,
          priority: targetPriority,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data?.error || 'Gagal menganalisis produk. Silakan coba beberapa saat lagi.'
        );
      }

      setAnalysis(data as ProductAnalysisResponse);
      requestAnimationFrame(() => {
        resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan jaringan. Periksa koneksi internetmu lalu coba lagi.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis(query, budget, priority);
  };

  const handlePresetClick = (preset: QuickPreset) => {
    const nextBudget = preset.budget ?? '';
    const nextPriority = preset.priority ?? 'Value Terbaik';
    setQuery(preset.query);
    setBudget(nextBudget);
    setPriority(nextPriority);
    void runAnalysis(preset.query, nextBudget, nextPriority);
  };

  const handleReset = () => {
    setQuery('');
    setBudget('');
    setPriority('Value Terbaik');
    setAnalysis(null);
    setActiveQuery('');
    setActiveMaxBudget(undefined);
    setError(null);
    setFollowUps([]);
    setFollowUpError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 200);
  };

  const handleNavJump = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      searchInputRef.current?.focus();
    }
  };

  const handleAskFollowUp = async (question: string) => {
    if (!analysis) return;
    setIsAskingFollowUp(true);
    setFollowUpError(null);

    try {
      const response = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: activeQuery,
          question,
          analysis: {
            winner_name: analysis.winner_name,
            products: analysis.products,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Gagal mendapatkan jawaban lanjutan.');
      }

      setFollowUps((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          question,
          answer: data.answer,
          recommended_product: data.recommended_product || undefined,
        },
        ...prev,
      ]);
    } catch (err) {
      setFollowUpError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim pertanyaan lanjutan. Silakan coba lagi.'
      );
    } finally {
      setIsAskingFollowUp(false);
    }
  };

  const sortedProducts = useMemo(() => {
    if (!analysis) return [];
    const list = [...analysis.products];
    if (sortBy === 'score') {
      return list.sort((a, b) => b.value_score - a.value_score);
    }
    if (sortBy === 'price') {
      return list.sort((a, b) => {
        const pa = a.price_numeric > 0 ? a.price_numeric : Number.MAX_SAFE_INTEGER;
        const pb = b.price_numeric > 0 ? b.price_numeric : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    }
    // Default recommended: winner first, then descending value_score
    return list.sort((a, b) => {
      if (a.is_winner !== b.is_winner) return a.is_winner ? -1 : 1;
      return b.value_score - a.value_score;
    });
  }, [analysis, sortBy]);

  const gridColumnsClass =
    sortedProducts.length === 4
      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark + Custom SVG Logo */}
          <a
            href="#cari-produk"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <BrandLogo className="h-9 w-9 shrink-0" />
            <span>
              PilihMana<span className="text-emerald-600">Yah?</span>
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => handleNavJump('cari-produk')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cari Produk
            </button>
            <button
              type="button"
              onClick={() => handleNavJump('perbandingan')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Perbandingan
            </button>
            <button
              type="button"
              onClick={() => handleNavJump('link-produk')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Review Video
            </button>
            <button
              type="button"
              onClick={() => handleNavJump('tips-belanja')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tips Belanja
            </button>
            <button
              type="button"
              onClick={() => handleNavJump('tanya-ai')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tanya AI
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="h-9 px-4 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              Analisis Baru
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Hero Copy */}
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold text-indigo-700">
              PilihManaYah? · Asisten Belanja AI Anti-Zonk
            </p>
            <TransparencyBadge placement="bottom" />
          </div>
          <h1
            className="font-extrabold tracking-tight text-slate-900 leading-[1.15] text-balance"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' }}
          >
            Bingung pilih barang? Bandingkan dulu sebelum checkout.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Ketik barang apa saja — PilihManaYah? menganalisis 3–4 merek dan seri populer di Tokopedia, Shopee &amp; TikTok Shop lengkap dengan Value Score, kelebihan, dan red flags pembeli.
          </p>
        </div>

        {/* Search Card */}
        <SearchCard
          query={query}
          budget={budget}
          priority={priority}
          isLoading={isLoading}
          inputRef={searchInputRef}
          onQueryChange={setQuery}
          onBudgetChange={setBudget}
          onPriorityChange={setPriority}
          onSubmit={handleSubmit}
          onPresetClick={handlePresetClick}
        />

        {/* Error Alert */}
        {error && !isLoading && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="h-5 w-5 text-rose-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-rose-900">
                  Analisis belum berhasil dijalankan
                </p>
                <p className="text-sm text-rose-700 mt-0.5">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void runAnalysis(query, budget, priority)}
              className="h-10 px-4 bg-white hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div ref={resultsTopRef}>
            <LoadingSkeleton />
          </div>
        )}

        {/* Empty / First Visit Editorial Overview */}
        {!isLoading && !analysis && !error && (
          <section
            aria-label="Cara kerja PilihManaYah?"
            className="pt-4 border-t border-slate-200/80"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                  01.
                </p>
                <h2 className="text-base font-bold text-slate-900">
                  Tulis Kebutuhan Apa Saja
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Dari elektronik kos, audio, skincare, hingga perlengkapan kerja. Tambahkan budget opsional agar rekomendasi makin tepat sasaran.
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
                  02.
                </p>
                <h2 className="text-base font-bold text-slate-900">
                  Bandingkan Skor &amp; Red Flags
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Bukan cuma kelebihan — lihat juga keluhan nyata pembeli Indonesia sebelum kamu terlanjur membeli barang yang kurang awet.
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                  03.
                </p>
                <h2 className="text-base font-bold text-slate-900">
                  Langsung Cek di Marketplace
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Setiap produk dilengkapi tombol pencarian langsung ke Tokopedia dan Shopee menggunakan nama seri yang spesifik.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Results Dashboard */}
        {!isLoading && analysis && (
          <motion.div
            ref={resultsTopRef}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-8 scroll-mt-20"
          >
            {/* Understood Context + Sort Bar */}
            <div
              id="perbandingan"
              className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 scroll-mt-20"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-emerald-700">
                  Ringkasan Kebutuhan · {analysis.products.length} Produk Dibandingkan
                  {activeMaxBudget
                    ? ` · Maks. Rp ${formatRupiahInput(String(activeMaxBudget))}`
                    : ''}
                </p>
                <p className="text-sm sm:text-base font-medium text-slate-800">
                  {analysis.query_understood}
                </p>
              </div>

              {/* Sort Segmented Control */}
              <div
                role="group"
                aria-label="Urutkan hasil perbandingan"
                className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start md:self-auto shrink-0"
              >
                {(
                  [
                    { id: 'recommended', label: 'Rekomendasi' },
                    { id: 'score', label: 'Skor Tertinggi' },
                    { id: 'price', label: 'Termurah' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSortBy(option.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sortBy === option.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Winner Highlight Banner */}
            <WinnerBanner analysis={analysis} maxBudget={activeMaxBudget} />

            {/* Side-by-Side Comparison Cards */}
            <section aria-label="Kartu perbandingan produk" className="space-y-3">
              <div className={`grid ${gridColumnsClass} gap-5 items-stretch`}>
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.name}
                    product={product}
                    maxBudget={activeMaxBudget}
                  />
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Tips: Saat membuka marketplace, abaikan produk berlabel &ldquo;Ad/Iklan&rdquo; di baris teratas. Semua tautan dibuka dalam urutan Terlaris dan 100% bebas parameter affiliate.
              </p>
            </section>

            {/* Real Video Reviews & WhatsApp Share Hub */}
            <ComparisonLinks
              products={sortedProducts}
              queryTitle={activeQuery}
              winnerReason={analysis.winner_reason}
              maxBudget={activeMaxBudget}
            />

            {/* Smart Buying Tips */}
            <BuyingTips tips={analysis.smart_buying_tips} />

            {/* Follow-Up Question Box */}
            <FollowUpBox
              originalQuery={activeQuery}
              analysis={analysis}
              maxBudget={activeMaxBudget}
              items={followUps}
              isAsking={isAskingFollowUp}
              error={followUpError}
              onAsk={handleAskFollowUp}
            />
          </motion.div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="mt-12 border-t border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-medium text-slate-700">
              © 2026 PilihManaYah? · Dikembangkan oleh <span className="font-semibold text-slate-900">BregsiAJ</span>
            </p>
            <TransparencyBadge placement="top" />
          </div>
          <p>
            Estimasi harga dapat berubah sewaktu-waktu di Tokopedia, Shopee &amp; TikTok Shop. Selalu cek ulasan toko dan garansi resmi sebelum checkout.
          </p>
        </div>
      </footer>
    </div>
  );
}
