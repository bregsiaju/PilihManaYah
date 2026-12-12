interface BuyingTipsProps {
  tips: string[];
}

export default function BuyingTips({ tips }: BuyingTipsProps) {
  if (!tips || tips.length === 0) return null;

  return (
    <section
      id="tips-belanja"
      aria-label="Tips belanja cerdas"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8"
    >
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">
          Tips Belanja Cerdas Sebelum Checkout
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Hal praktis yang perlu dicek agar tidak salah pilih varian atau toko.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tips.map((tip, index) => (
          <div
            key={index}
            className="pt-4 border-t border-slate-100 md:border-t-0 md:pt-0 md:pr-4"
          >
            <p className="font-mono text-xs font-semibold text-indigo-600 tabular-nums mb-1.5">
              0{index + 1}.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{tip}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
