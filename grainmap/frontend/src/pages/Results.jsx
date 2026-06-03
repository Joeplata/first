import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GrainMapView from "../components/GrainMapView/GrainMapView";
import RefineFlow from "../components/RefineFlow/RefineFlow";

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // Hold result in local state so refinements can merge in
  const [result, setResult] = useState(state?.result ?? null);
  const [refiningZone, setRefiningZone] = useState(null); // ZoneAnalysis | null
  const [lastRefinedZones, setLastRefinedZones] = useState([]); // for the "updated" flash

  if (!result) {
    navigate("/upload", { replace: true });
    return null;
  }

  function handleRequestRefinement(zone) {
    setRefiningZone(zone);
  }

  function handleRefineComplete(updatedZones) {
    // Merge refined zones back into the full result
    setResult((prev) => {
      const updatedIds = new Set(updatedZones.map((z) => z.zone_id));
      const merged = prev.zones.map((z) =>
        updatedIds.has(z.zone_id)
          ? updatedZones.find((u) => u.zone_id === z.zone_id)
          : z
      );
      // Also add any zones that weren't in the original result
      updatedZones.forEach((uz) => {
        if (!merged.find((z) => z.zone_id === uz.zone_id)) {
          merged.push(uz);
        }
      });
      // Re-derive problem_areas and irritation flags from merged zones
      const problemAreas = merged
        .filter((z) => z.confidence === "low" || z.conflict)
        .map((z) => z.zone_id);
      const activeIrritationZones = merged
        .filter((z) => z.visible_irritation)
        .map((z) => z.zone_id);

      return {
        ...prev,
        zones: merged,
        problem_areas: problemAreas,
        active_irritation_detected: activeIrritationZones.length > 0,
        active_irritation_zones: activeIrritationZones,
      };
    });

    setLastRefinedZones(updatedZones.map((z) => z.zone_id));
    setRefiningZone(null);

    // Clear the "updated" flash after 3s
    setTimeout(() => setLastRefinedZones([]), 3000);
  }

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

      {/* Active irritation banner */}
      {result.active_irritation_detected && (
        <div className="mx-6 mt-4 bg-red-950 border border-red-800 rounded-xl px-4 py-3 flex items-start gap-3">
          <span className="text-red-400 mt-0.5 text-sm">⚠</span>
          <div>
            <p className="text-sm font-medium text-red-300">Active irritation detected</p>
            <p className="text-xs text-red-400 mt-0.5">
              Zone{result.active_irritation_zones.length > 1 ? "s" : ""}{" "}
              {result.active_irritation_zones.join(", ")} show signs of irritation or razor bumps.
              Allow these areas to heal before shaving.
            </p>
          </div>
        </div>
      )}

      {/* Refinement success toast */}
      {lastRefinedZones.length > 0 && (
        <div className="mx-6 mt-3 bg-emerald-950 border border-emerald-800 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="text-emerald-400 text-sm">✓</span>
          <p className="text-sm text-emerald-300">
            Zone{lastRefinedZones.length > 1 ? "s" : ""} {lastRefinedZones.join(", ")} refined and updated.
          </p>
        </div>
      )}

      <div className="flex-1 px-4 py-4 pb-10">
        <GrainMapView
          result={result}
          onRequestRefinement={handleRequestRefinement}
        />
      </div>

      {/* RefineFlow modal */}
      {refiningZone && (
        <RefineFlow
          zone={refiningZone}
          onComplete={handleRefineComplete}
          onCancel={() => setRefiningZone(null)}
        />
      )}
    </div>
  );
}
