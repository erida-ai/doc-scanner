interface Props {
  onComplete: () => void;
}

export function ScanOverlay({ onComplete }: Props) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
      {/* Зелен полупрозрачен overlay */}
      <div className="absolute inset-0 bg-brand-green/10" />

      {/* Лазерна линия */}
      <div
        className="absolute left-0 right-0 h-0.5 bg-brand-green shadow-[0_0_12px_4px_rgba(0,255,136,0.7)] animate-scan-line"
        style={{ top: 0 }}
        onAnimationEnd={onComplete}
      />

      {/* Ъглови маркери */}
      {[
        "top-2 left-2 border-t-2 border-l-2",
        "top-2 right-2 border-t-2 border-r-2",
        "bottom-2 left-2 border-b-2 border-l-2",
        "bottom-2 right-2 border-b-2 border-r-2",
      ].map((cls, i) => (
        <div key={i} className={`absolute w-6 h-6 border-brand-green ${cls}`} />
      ))}

      {/* Текст */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center">
        <span className="text-brand-green text-sm font-mono tracking-widest animate-pulse">
          АНАЛИЗИРАМ...
        </span>
      </div>
    </div>
  );
}
