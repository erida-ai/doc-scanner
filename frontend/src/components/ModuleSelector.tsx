interface Props {
  onSelect: (module: "archive" | "expenses") => void;
}

export function ModuleSelector({ onSelect }: Props) {
  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(7,151,177,0.10) 0%, transparent 70%)",
        }}
      />

      {/* Header */}
      <header className="relative border-b border-brand-border px-8 py-4 flex items-center justify-between">
        <img src="/logo.webp" alt="Erida" className="h-14 w-auto" />
        <p className="text-xs text-gray-500 tracking-widest uppercase">Виртуален Архив</p>
      </header>

      {/* Content */}
      <div className="relative flex-1 flex flex-col items-center justify-center p-8">
        <div className="mb-10 text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">
            Изберете модул
          </h1>
          <p className="text-gray-500 text-sm">Какво искате да направите днес?</p>
        </div>

        <div className="grid grid-cols-2 gap-6 max-w-2xl w-full">
          <ModuleCard
            icon={
              <svg className="w-6 h-6 text-brand-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75a2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
              </svg>
            }
            title="Дигитален Архив"
            description="Сканиране и класификация на документи — договори, фактури, нотариални актове."
            onClick={() => onSelect("archive")}
          />
          <ModuleCard
            icon={
              <svg className="w-6 h-6 text-brand-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
              </svg>
            }
            title="Разходи и командировки"
            description="Автоматично извличане от касови бележки и маршрутизиране за одобрение от мениджър."
            onClick={() => onSelect("expenses")}
          />
        </div>

        <p className="mt-10 text-gray-600 text-xs tracking-wide">Powered by Google Cloud &amp; Gemini</p>
      </div>
    </div>
  );
}

function ModuleCard({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-brand-border bg-brand-panel p-8 text-left
                 hover:border-brand-green/60 hover:bg-brand-green/5
                 transition-all duration-200 group"
    >
      <div className="w-12 h-12 rounded-xl bg-brand-green/10 border border-brand-green/20
                      flex items-center justify-center mb-5">
        {icon}
      </div>
      <h2 className="text-white font-semibold text-lg mb-2 group-hover:text-brand-green transition-colors">
        {title}
      </h2>
      <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
    </button>
  );
}
