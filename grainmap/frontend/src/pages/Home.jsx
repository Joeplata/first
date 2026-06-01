import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <GrainIcon />
          <span className="text-lg font-semibold tracking-tight text-white">GrainMap</span>
        </div>
        <span className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Beta</span>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center max-w-md mx-auto w-full">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-zinc-400 font-medium">AI-Powered Hair Analysis</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white mb-4 leading-tight">
            Shave with<br />
            <span className="text-emerald-400">the grain.</span><br />
            Your grain.
          </h1>

          <p className="text-zinc-400 text-base leading-relaxed max-w-sm">
            Upload a few photos of your face and neck. GrainMap analyzes your hair follicle
            directions across 8 zones and tells you exactly how to shave each one — no more
            irritation, no more ingrown hairs.
          </p>
        </div>

        {/* How it works */}
        <div className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mb-8 text-left">
          <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-4">How it works</p>
          <ol className="space-y-3">
            {[
              { n: "1", label: "Upload 3–5 photos", desc: "Front, sides, chin-up angles" },
              { n: "2", label: "AI maps your grain", desc: "Claude Vision analyzes each zone" },
              { n: "3", label: "Get your shaving guide", desc: "Zone-by-zone direction map" },
            ].map(({ n, label, desc }) => (
              <li key={n} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 flex items-center justify-center">
                  {n}
                </span>
                <div>
                  <p className="text-sm font-medium text-zinc-200">{label}</p>
                  <p className="text-xs text-zinc-500">{desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <button
          onClick={() => navigate("/upload")}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950 font-semibold text-base py-4 rounded-xl transition-colors"
        >
          Build My GrainMap
        </button>

        <p className="text-xs text-zinc-600 mt-4">
          Photos are analyzed and discarded — never stored.
        </p>
      </main>
    </div>
  );
}

function GrainIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-emerald-400">
      <path d="M12 3C12 3 7 8 7 13a5 5 0 0010 0c0-5-5-10-5-10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 8v8M9 11l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
