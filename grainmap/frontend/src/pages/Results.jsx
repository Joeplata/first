import { useLocation, useNavigate } from "react-router-dom";
import GrainMapView from "../components/GrainMapView/GrainMapView";

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // If navigated directly without state, redirect to upload
  if (!state?.result) {
    navigate("/upload", { replace: true });
    return null;
  }

  const { result } = state;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between border-b border-zinc-800">
        <button
          onClick={() => navigate("/upload")}
          className="text-zinc-400 hover:text-white transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12 4L6 10l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className="text-base font-semibold text-white">Your GrainMap</span>
        <button
          onClick={() => navigate("/")}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          New map
        </button>
      </header>

      {/* Summary banner */}
      {result.active_irritation_detected && (
        <div className="mx-6 mt-4 bg-red-950 border border-red-800 rounded-xl px-4 py-3 flex items-start gap-3">
          <span className="text-red-400 mt-0.5">⚠</span>
          <div>
            <p className="text-sm font-medium text-red-300">Active irritation detected</p>
            <p className="text-xs text-red-400 mt-0.5">
              Zones {result.active_irritation_zones.join(", ")} show signs of razor bumps or ingrown hairs.
              Allow these areas to heal before shaving.
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 px-4 py-4 pb-8">
        <GrainMapView result={result} />
      </div>
    </div>
  );
}
