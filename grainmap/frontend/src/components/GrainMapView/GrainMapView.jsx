import { useState } from "react";
import ZoneCard from "../ZoneCard/ZoneCard";

/* ─── Zone geometry ─────────────────────────────────────────────
 * All coordinates are in the SVG viewBox "0 0 200 320".
 * Polygons are approximate zone fills used for the heatmap.
 * Centers are where directional arrows are placed.
 */

const ZONE_POLYGONS = {
  Z1: [
    "47,60 72,52 80,68 80,98 54,96 47,78",       // left cheek
    "153,60 128,52 120,68 120,98 146,96 153,78",  // right cheek
  ],
  Z2: [
    "54,96 80,98 82,128 60,125 48,108",           // left jaw
    "146,96 120,98 118,128 140,125 152,108",       // right jaw
  ],
  Z3: ["88,112 100,108 112,112 112,126 100,130 88,126"],
  Z4: ["82,128 80,150 100,162 120,150 118,128 100,136"],
  Z5: ["57,125 82,128 100,136 118,128 143,125 136,152 100,164 64,152"],
  Z6: ["82,164 80,232 120,232 118,164"],
  Z7: ["70,162 55,182 55,228 80,232 82,164"],
  Z8: ["130,162 145,182 145,228 120,232 118,164"],
};

// Arrow positions — bilateral zones get two arrows
const ZONE_ARROW_CENTERS = {
  Z1: [{ x: 62, y: 76 }, { x: 138, y: 76 }],
  Z2: [{ x: 63, y: 112 }, { x: 137, y: 112 }],
  Z3: [{ x: 100, y: 120 }],
  Z4: [{ x: 100, y: 144 }],
  Z5: [{ x: 100, y: 154 }],
  Z6: [{ x: 100, y: 196 }],
  Z7: [{ x: 65, y: 198 }],
  Z8: [{ x: 135, y: 198 }],
};

const IRRITATION_OPACITY = { none: 0, mild: 0.12, moderate: 0.28, severe: 0.5 };

const CONFIDENCE_COLORS = {
  high:   { dot: "#34d399", arrow: "#34d399", label: "High" },
  medium: { dot: "#fbbf24", arrow: "#fbbf24", label: "Medium" },
  low:    { dot: "#f87171", arrow: "#f87171", label: "Low" },
};

/* ─── Face diagram (fully inline SVG) ──────────────────────────── */

function FaceDiagram({ zones, activeZoneId, onZoneClick }) {
  const zoneMap = Object.fromEntries(zones.map((z) => [z.zone_id, z]));

  return (
    <svg viewBox="0 0 200 320" fill="none" className="w-full max-h-[400px]">
      <defs>
        {/* Arrow markers — one per zone for unique color */}
        {zones.map((zone) => {
          const color = zone.conflict
            ? "#f87171"
            : (CONFIDENCE_COLORS[zone.confidence] || CONFIDENCE_COLORS.low).arrow;
          return (
            <marker
              key={zone.zone_id}
              id={`arrow-${zone.zone_id}`}
              markerWidth="5"
              markerHeight="5"
              refX="2.5"
              refY="2.5"
              orient="auto"
            >
              <path d="M0,0 L5,2.5 L0,5 Z" fill={color} />
            </marker>
          );
        })}
      </defs>

      {/* ── Layer 1: Base fills (head + neck body) ── */}
      <ellipse cx="100" cy="80" rx="55" ry="65" fill="#18181b" />
      <rect x="70" y="158" width="60" height="80" rx="4" fill="#18181b" />

      {/* ── Layer 2: Irritation heatmap ── */}
      {zones.map((zone) => {
        const opacity = IRRITATION_OPACITY[zone.irritation_level] ?? 0;
        if (opacity === 0) return null;
        const polygons = ZONE_POLYGONS[zone.zone_id] || [];
        return polygons.map((pts, i) => (
          <polygon
            key={`${zone.zone_id}-heat-${i}`}
            points={pts}
            fill="#ef4444"
            fillOpacity={opacity}
          />
        ));
      })}

      {/* ── Layer 3: Outlines and zone boundaries ── */}
      <ellipse cx="100" cy="80" rx="55" ry="65" stroke="#3f3f46" strokeWidth="1.5" />
      <rect x="70" y="158" width="60" height="80" rx="4" stroke="#3f3f46" strokeWidth="1.5" />
      <path d="M65 238 Q75 250 100 255 Q125 250 135 238" stroke="#3f3f46" strokeWidth="1.5" strokeLinecap="round" />

      {/* Zone dividers */}
      <path d="M48 95 Q72 103 100 103 Q128 103 152 95" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M55 125 Q72 133 85 132 M115 132 Q128 133 145 125" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M85 132 Q93 145 100 148 Q107 145 115 132" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M80 152 Q100 162 120 152" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M70 158 Q100 168 130 158" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M82 162 L80 228 M118 162 L120 228" stroke="#27272a" strokeWidth="1" strokeDasharray="3 3" />

      {/* ── Layer 4: Facial features ── */}
      <ellipse cx="83" cy="72" rx="7" ry="5" fill="#27272a" stroke="#52525b" strokeWidth="1" />
      <ellipse cx="117" cy="72" rx="7" ry="5" fill="#27272a" stroke="#52525b" strokeWidth="1" />
      <circle cx="83" cy="72" r="2.5" fill="#52525b" />
      <circle cx="117" cy="72" r="2.5" fill="#52525b" />
      <path d="M97 75 Q95 88 93 92 Q97 95 100 95 Q103 95 107 92 Q105 88 103 75" stroke="#3f3f46" strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M92 118 Q100 124 108 118" stroke="#3f3f46" strokeWidth="1.5" strokeLinecap="round" fill="none" />

      {/* ── Layer 5: Zone labels ── */}
      <text x="57" y="82" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z1</text>
      <text x="143" y="82" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z1</text>
      <text x="58" y="115" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z2</text>
      <text x="142" y="115" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z2</text>
      <text x="100" y="121" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z3</text>
      <text x="100" y="147" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z4</text>
      <text x="100" y="158" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z5</text>
      <text x="100" y="185" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z6</text>
      <text x="63" y="185" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z7</text>
      <text x="137" y="185" fontFamily="system-ui" fontSize="7" fill="#3f3f46" textAnchor="middle">Z8</text>

      {/* ── Layer 6: Zone click targets ── */}
      {Object.entries(ZONE_POLYGONS).map(([zoneId, polygons]) => {
        const isAnalyzed = !!zoneMap[zoneId];
        const isActive = activeZoneId === zoneId;
        return polygons.map((pts, i) => (
          <polygon
            key={`${zoneId}-hit-${i}`}
            points={pts}
            fill={isActive ? "white" : "transparent"}
            fillOpacity={isActive ? 0.06 : 0}
            stroke={isActive ? "white" : "transparent"}
            strokeWidth={isActive ? "0.8" : "0"}
            strokeOpacity={0.2}
            style={{ cursor: isAnalyzed ? "pointer" : "default" }}
            onClick={() => isAnalyzed && onZoneClick(zoneId)}
          />
        ));
      })}

      {/* ── Layer 7: Directional arrows ── */}
      {zones.map((zone) => {
        const centers = ZONE_ARROW_CENTERS[zone.zone_id] || [];
        const color = zone.conflict
          ? "#f87171"
          : (CONFIDENCE_COLORS[zone.confidence] || CONFIDENCE_COLORS.low).arrow;
        const isActive = activeZoneId === zone.zone_id;
        const rad = ((zone.direction_degrees - 90) * Math.PI) / 180;
        const len = 9;

        return centers.map(({ x, y }, i) => {
          const x2 = x + Math.cos(rad) * len;
          const y2 = y + Math.sin(rad) * len;
          return (
            <g
              key={`${zone.zone_id}-arrow-${i}`}
              onClick={() => onZoneClick(zone.zone_id)}
              style={{ cursor: "pointer" }}
            >
              {isActive && (
                <circle cx={x} cy={y} r="10" fill={color} fillOpacity="0.15" />
              )}
              <circle
                cx={x} cy={y} r="6"
                fill={color}
                fillOpacity={isActive ? 0.3 : 0.18}
                stroke={color}
                strokeWidth="0.8"
              />
              <line
                x1={x} y1={y} x2={x2} y2={y2}
                stroke={color}
                strokeWidth="2"
                markerEnd={`url(#arrow-${zone.zone_id})`}
              />
            </g>
          );
        });
      })}
    </svg>
  );
}

/* ─── Main component ────────────────────────────────────────────── */

export default function GrainMapView({ result, onRequestRefinement }) {
  const [activeZone, setActiveZone] = useState(null);

  const zoneMap = Object.fromEntries(result.zones.map((z) => [z.zone_id, z]));
  const activeZoneData = activeZone ? zoneMap[activeZone] : null;

  function handleZoneClick(zoneId) {
    setActiveZone((prev) => (prev === zoneId ? null : zoneId));
  }

  // Zones that would benefit from refinement
  const refinableZones = result.zones.filter(
    (z) => z.confidence === "low" || z.conflict
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Overall summary */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-2">
          Assessment
        </p>
        <p className="text-sm text-zinc-300 leading-relaxed">{result.overall_summary}</p>
        {result.problem_areas.length > 0 && (
          <div className="flex items-center flex-wrap gap-2 mt-3">
            <span className="text-xs text-zinc-500">Problem zones:</span>
            {result.problem_areas.map((z) => (
              <button
                key={z}
                onClick={() => handleZoneClick(z)}
                className="px-2 py-0.5 rounded-md bg-red-950 border border-red-800 text-xs text-red-300 font-medium hover:bg-red-900 transition-colors"
              >
                {z}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-1 flex-wrap">
        {Object.entries(CONFIDENCE_COLORS).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: val.dot }} />
            <span className="text-xs text-zinc-500">{val.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: "#ef4444", opacity: 0.5 }} />
          <span className="text-xs text-zinc-500">Irritation</span>
        </div>
        <span className="text-xs text-zinc-600">Tap a zone</span>
      </div>

      {/* Diagram */}
      <div className="flex justify-center">
        <div className="w-full max-w-xs">
          <FaceDiagram
            zones={result.zones}
            activeZoneId={activeZone}
            onZoneClick={handleZoneClick}
          />
        </div>
      </div>

      {/* Active zone detail */}
      {activeZoneData && (
        <ZoneCard
          zone={activeZoneData}
          onClose={() => setActiveZone(null)}
          onRefine={
            onRequestRefinement
              ? () => {
                  setActiveZone(null);
                  onRequestRefinement(activeZoneData);
                }
              : null
          }
        />
      )}

      {/* Refinement suggestions */}
      {refinableZones.length > 0 && onRequestRefinement && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-3">
            Refine These Zones
          </p>
          <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
            Upload a close-up photo of specific zones to improve confidence or resolve
            conflicting directions.
          </p>
          <div className="flex flex-col gap-2">
            {refinableZones.map((zone) => (
              <RefineZoneButton
                key={zone.zone_id}
                zone={zone}
                onClick={() => onRequestRefinement(zone)}
              />
            ))}
          </div>
        </div>
      )}

      {/* All zones list */}
      <div className="space-y-2">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest px-1">
          All Zones
        </p>
        {result.zones.length === 0 ? (
          <p className="text-sm text-zinc-500 px-1">
            No zones detected. Re-upload with clearer photos.
          </p>
        ) : (
          result.zones.map((zone) => (
            <ZoneSummaryRow
              key={zone.zone_id}
              zone={zone}
              isActive={activeZone === zone.zone_id}
              onClick={() => handleZoneClick(zone.zone_id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* ─── Sub-components ────────────────────────────────────────────── */

function RefineZoneButton({ zone, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-between w-full bg-zinc-800 hover:bg-zinc-700 rounded-xl px-4 py-3 transition-colors group"
    >
      <div className="flex items-center gap-3">
        <span
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{
            backgroundColor: zone.conflict ? "#f87171" : "#fbbf24",
          }}
        />
        <div className="text-left">
          <span className="text-sm font-medium text-zinc-200">
            {zone.zone_id} — {zone.zone_name}
          </span>
          <p className="text-xs text-zinc-500 mt-0.5">
            {zone.conflict ? "Conflict detected" : "Low confidence"}
          </p>
        </div>
      </div>
      <span className="text-xs text-emerald-400 font-medium group-hover:text-emerald-300 transition-colors flex items-center gap-1">
        Refine
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

function ZoneSummaryRow({ zone, isActive, onClick }) {
  const conf = CONFIDENCE_COLORS[zone.confidence] || CONFIDENCE_COLORS.low;
  const irritOpacity = IRRITATION_OPACITY[zone.irritation_level] ?? 0;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-zinc-900 border rounded-xl px-4 py-3 transition-all ${
        isActive ? "border-zinc-600" : "border-zinc-800 hover:border-zinc-700"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Confidence dot */}
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: zone.conflict ? "#f87171" : conf.dot }}
          />
          <div className="text-left">
            <span className="text-sm font-medium text-zinc-200">
              {zone.zone_id} — {zone.zone_name}
            </span>
            <span className="text-xs text-zinc-500 ml-2">{zone.dominant_direction}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Irritation heat indicator */}
          {irritOpacity > 0 && (
            <span
              className="w-3 h-3 rounded"
              style={{ backgroundColor: "#ef4444", opacity: irritOpacity * 2 + 0.3 }}
              title={`Irritation: ${zone.irritation_level}`}
            />
          )}
          {zone.visible_irritation && (
            <span className="text-xs bg-red-950 border border-red-800 text-red-300 px-1.5 py-0.5 rounded">
              Irritation
            </span>
          )}
          {zone.conflict && (
            <span className="text-xs bg-yellow-950 border border-yellow-800 text-yellow-300 px-1.5 py-0.5 rounded">
              Conflict
            </span>
          )}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            className={`text-zinc-600 transition-transform ${isActive ? "rotate-180" : ""}`}
          >
            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {isActive && (
        <p className="text-xs text-zinc-400 mt-2 leading-relaxed pt-2 border-t border-zinc-800">
          {zone.shave_instruction}
        </p>
      )}
    </button>
  );
}
