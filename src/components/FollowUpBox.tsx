import React, { useState } from 'react';
import { ExternalLink, Loader2, MessageSquare, Send } from 'lucide-react';
import { FollowUpItem, ProductAnalysisResponse } from '../types';
import {
  buildShopeeUrl,
  buildTikTokShopUrl,
  buildTokopediaUrl,
  getSuggestedFollowUps,
} from '../utils/marketplace';

interface FollowUpBoxProps {
  originalQuery: string;
  analysis: ProductAnalysisResponse;
  maxBudget?: number;
  items: FollowUpItem[];
  isAsking: boolean;
  error: string | null;
  onAsk: (question: string) => Promise<void>;
}

export default function FollowUpBox({
  originalQuery,
  analysis,
  maxBudget,
  items,
  isAsking,
  error,
  onAsk,
}: FollowUpBoxProps) {
  const [question, setQuestion] = useState('');
  const suggestions = getSuggestedFollowUps(originalQuery, analysis);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isAsking) return;
    setQuestion('');
    await onAsk(trimmed);
  };

  const handleSuggestionClick = async (suggestedQuestion: string) => {
    if (isAsking) return;
    await onAsk(suggestedQuestion);
  };

  return (
    <section
      id="tanya-ai"
      aria-label="Tanya lanjutan tentang produk"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8"
    >
      <div className="flex items-start gap-3 mb-5">
        <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Masih Ragu? Tanya Lanjutan ke AI
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Tanyakan detail spesifik tentang {analysis.products.length} produk di atas untuk keputusan yang lebih mantap.
          </p>
        </div>
      </div>

      {/* 1-Click Follow-Up Suggestions */}
      <div className="flex flex-wrap gap-2 mb-5">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={isAsking}
            onClick={() => handleSuggestionClick(suggestion)}
            className="min-h-10 px-3.5 py-2 text-left text-xs sm:text-sm font-medium text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100/80 border border-indigo-200/80 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Custom Question Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="followup-input" className="sr-only">
          Tulis pertanyaan lanjutan
        </label>
        <input
          id="followup-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={isAsking}
          maxLength={240}
          placeholder={
            suggestions[0]
              ? `Contoh: ${suggestions[0]}`
              : 'Tulis pertanyaan spesifik tentang produk di atas...'
          }
          className="flex-1 h-11 px-4 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-xl transition-colors focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-3 focus:ring-indigo-600/15 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isAsking || question.trim().length < 2}
          className="h-11 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          {isAsking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Menjawab...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tanya AI</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 px-4 py-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl"
        >
          {error}
        </div>
      )}

      {/* Answers Thread */}
      {items.length > 0 && (
        <div className="mt-6 pt-6 border-t border-slate-100 space-y-5">
          {items.map((item) => {
            const matchedProduct = item.recommended_product
              ? analysis.products.find(
                  (p) =>
                    p.name.toLowerCase().includes(item.recommended_product!.toLowerCase()) ||
                    item.recommended_product!.toLowerCase().includes(p.name.toLowerCase())
                )
              : undefined;

            return (
              <div key={item.id} className="space-y-2 pb-5 last:pb-0 border-b last:border-b-0 border-slate-100">
                <p className="text-sm font-semibold text-slate-900">
                  “{item.question}”
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {item.answer}
                </p>

                {item.recommended_product && (
                  <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                    <span className="font-semibold text-emerald-700">
                      Paling sesuai: {item.recommended_product}
                    </span>
                    {matchedProduct && (
                      <>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <a
                          href={buildTokopediaUrl(matchedProduct.search_keyword, maxBudget)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline whitespace-nowrap"
                        >
                          <span>Tokopedia</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <a
                          href={buildShopeeUrl(matchedProduct.search_keyword, maxBudget)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#C83B1E] hover:underline whitespace-nowrap"
                        >
                          <span>Shopee</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <a
                          href={buildTikTokShopUrl(matchedProduct.search_keyword)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline whitespace-nowrap"
                        >
                          <span>TikTok Shop</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
