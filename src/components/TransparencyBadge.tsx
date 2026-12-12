import { useEffect, useId, useRef, useState } from 'react';
import { Info } from 'lucide-react';

interface TransparencyBadgeProps {
  placement?: 'top' | 'bottom';
}

export default function TransparencyBadge({
  placement = 'bottom',
}: TransparencyBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-describedby={isOpen ? tooltipId : undefined}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50/90 hover:bg-emerald-100/80 border border-emerald-200/90 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <span>🛡️ 100% Independen • Bebas Iklan &amp; Link Affiliate</span>
        <Info className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id={tooltipId}
          role="tooltip"
          className={`absolute left-0 z-40 w-80 max-w-[calc(100vw-2rem)] p-3.5 bg-slate-900 text-slate-100 text-xs leading-relaxed rounded-xl shadow-lg border border-slate-800 ${
            placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          <p className="font-semibold text-emerald-400 mb-1">
            Analisis Objektif Tanpa Komisi
          </p>
          <p className="text-slate-200">
            Semua rekomendasi murni hasil analisis AI berdasarkan spesifikasi nyata, durabilitas, dan keluhan pembeli. Seluruh tautan marketplace bersifat bersih tanpa link affiliate, kode referral, atau sponsor berbayar.
          </p>
        </div>
      )}
    </div>
  );
}
