import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzePhotos } from "../api/grainmap";
import UploadFlow from "../components/UploadFlow/UploadFlow";

export default function Upload() {
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(photoEntries) {
    setAnalyzing(true);
    setError(null);
    try {
      const data = await analyzePhotos(photoEntries);
      if (!data.success) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }
      navigate("/results", { state: { result: data.result } });
    } catch (err) {
      setError(err.message);
      setAnalyzing(false);
    }
  }

  if (analyzing) {
    return <AnalyzingScreen />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-5 flex items-center gap-3 border-b border-zinc-800">
        <button
          onClick={() => navigate("/")}
          className="text-zinc-400 hover:text-white transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className="text-base font-semibold text-white">Photo Upload</span>
      </header>

      <div className="flex-1 px-6 py-6 max-w-lg mx-auto w-full">
        {error && (
          <div className="mb-5 bg-red-950 border border-red-800 rounded-xl p-4">
            <p className="text-sm text-red-300 font-medium">Analysis Error</p>
            <p className="text-sm text-red-400 mt-1">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-xs text-red-400 underline mt-2"
            >
              Try again
            </button>
          </div>
        )}
        <UploadFlow onSubmit={handleSubmit} />
      </div>
    </div>
  );
}

function AnalyzingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="mb-6">
        <div className="w-16 h-16 rounded-full border-2 border-zinc-700 border-t-emerald-400 animate-spin mx-auto mb-6" />
        <h2 className="text-xl font-semibold text-white mb-2">Mapping your grain...</h2>
        <p className="text-zinc-400 text-sm max-w-xs">
          Claude Vision is analyzing your hair follicle directions across all 8 zones.
          This takes about 10–15 seconds.
        </p>
      </div>
      <div className="space-y-2 text-left w-full max-w-xs">
        {[
          "Detecting hair follicle orientations",
          "Mapping zone-by-zone directions",
          "Flagging conflict areas",
          "Generating your shaving guide",
        ].map((step, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
            <span className="text-xs text-zinc-500">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
