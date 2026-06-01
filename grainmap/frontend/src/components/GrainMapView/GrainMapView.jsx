import { useState } from "react";
import ZoneCard from "../ZoneCard/ZoneCard";

// Approximate center coordinates in the SVG viewBox (0 0 200 320)
const ZONE_CENTERS = {
  Z1: { x: 62, y: 78 },
  Z2: { x: 65, y: 112 },
  Z3: { x: 100, y: 138 },
  Z4: { x: 100, y: 150 },
  Z5: { x: 100, y: 162 },
  Z6: { x: 100, y: 192 },
  Z7: { x: 66, y: 193 },
  Z8: { x: 134, y: 193 },
};

// For mirrored zones (Z1, Z2 appear on both sides), we have a right-side entry too
const ZONE_CENTERS_RIGHT = {
  Z1: { x: 138, y: 78 },
  Z2: { x: 135, y: 112 },
};

const CONFIDENCE_COLORS = {
  high: { stroke: "#34d399", fill: "#34d399", label: "High", ring: "ring-emerald-500/30" },
  medium: { stroke: "#fbbf24", fill: "#fbbf24", label: "Medium", ring: "ring-yellow-500/30" },
  low: { stroke: "#f87171", fill: "#f87171", label: "Low", ring: "ring-red-500/30" },
};

function ArrowMarker({ id, color }) {
  return (
    <marker id={id} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
      <path d="M0,0 L6,3 L0,6 Z" fill={color} />
    </marker>
  );
}

function DirectionArrow({ x, y, degrees, color, onClick, isActive }) {
  const rad = ((degrees - 90) * Math.PI) / 180;
  const len = 10;
  const x2 = x + Math.cos(rad) * len;
  const y2 = y + Math.sin(rad) * len;
  const markerId = `arrow-${x}-${y}`;

  return (
    <g onClick={onClick} style={{ cursor: "pointer" }}>
      {isActive && <circle cx={x} cy={y} r="9" fill={color} fillOpacity="0.15" />}
      <circle cx={x} cy={y} r="6" fill={color} fillOpacity={isActive ? 0.3 : 0.15} stroke={color} strokeWidth="1" />
      <defs>
        <ArrowMarker id={markerId} color={color} />
      </defs>
      <line
        x1={x}
        y1={y}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth="2"
        markerEnd={`url(#${markerId})`}
      />
    </g>
  );
}

export default function GrainMapView({ result }) {
  const [activeZone, setActiveZone] = useState(null);

  const zoneMap = Object.fromEntries(result.zones.map((z) => [z.zone_id, z]));
  const activeZoneData = activeZone ? zoneMap[activeZone] : null;

  function handleZoneClick(zoneId) {
    setActiveZone((prev) => (prev === zoneId ? null : zoneId));
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Summary */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-2">Overall Assessment</p>
        <p className="text-sm text-zinc-300 leading-relaxed">{result.overall_summary}</p>
        {result.problem_areas.length > 0 && (
          <div className="flex items-center gap-2 mt-3">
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

      {/* Confidence legend */}
      <div className="flex items-center gap-4 px-1">
        {Object.entries(CONFIDENCE_COLORS).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: val.fill }} />
            <span className="text-xs text-zinc-500">{val.label}</span>
          </div>
        ))}
        <span className="text-xs text-zinc-600 ml-auto">Tap a zone</span>
      </div>

      {/* SVG diagram with overlaid arrows */}
      <div className="relative flex justify-center">
        <div className="relative w-full max-w-xs">
          {/* Base diagram */}
          <object
            data="/zone-diagram.svg"
            type="image/svg+xml"
            className="w-full pointer-events-none select-none"
            style={{ maxHeight: "400px" }}
            aria-label="Face and neck zone diagram"
          />

          {/* Arrow overlay using a matching SVG */}
          <svg
            viewBox="0 0 200 320"
            className="absolute inset-0 w-full h-full"
            style={{ maxHeight: "400px" }}
          >
            {/* Clickable zone hit areas */}
            {result.zones.map((zone) => {
              const center = ZONE_CENTERS[zone.zone_id];
              if (!center) return null;
              const colors = CONFIDENCE_COLORS[zone.confidence] || CONFIDENCE_COLORS.low;
              const isActive = activeZone === zone.zone_id;

              const elements = [
                <DirectionArrow
                  key={zone.zone_id}
                  x={center.x}
                  y={center.y}
                  degrees={zone.direction_degrees}
                  color={zone.conflict ? "#f87171" : colors.fill}
                  onClick={() => handleZoneClick(zone.zone_id)}
                  isActive={isActive}
                />,
              ];

              // Render on right side too for bilateral zones
              const rightCenter = ZONE_CENTERS_RIGHT[zone.zone_id];
              if (rightCenter) {
                elements.push(
                  <DirectionArrow
                    key={`${zone.zone_id}-r`}
                    x={rightCenter.x}
                    y={rightCenter.y}
                    degrees={zone.direction_degrees}
                    color={zone.conflict ? "#f87171" : colors.fill}
                    onClick={() => handleZoneClick(zone.zone_id)}
                    isActive={isActive}
                  />
                );
              }

              return elements;
            })}
          </svg>
        </div>
      </div>

      {/* Active zone detail card */}
      {activeZoneData && (
        <ZoneCard zone={activeZoneData} onClose={() => setActiveZone(null)} />
      )}

      {/* All zones list */}
      <div className="space-y-2">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest px-1">All Zones</p>
        {result.zones.map((zone) => (
          <ZoneSummaryRow
            key={zone.zone_id}
            zone={zone}
            isActive={activeZone === zone.zone_id}
            onClick={() => handleZoneClick(zone.zone_id)}
          />
        ))}
        {result.zones.length === 0 && (
          <p className="text-sm text-zinc-500 px-1">No zones detected. Try re-uploading with clearer photos.</p>
        )}
      </div>
    </div>
  );
}

function ZoneSummaryRow({ zone, isActive, onClick }) {
  const colors = CONFIDENCE_COLORS[zone.confidence] || CONFIDENCE_COLORS.low;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-zinc-900 border rounded-xl px-4 py-3 transition-all ${
        isActive ? `border-zinc-600 ${colors.ring} ring-2` : "border-zinc-800 hover:border-zinc-700"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: zone.conflict ? "#f87171" : colors.fill }}
          />
          <div>
            <span className="text-sm font-medium text-zinc-200">
              {zone.zone_id} — {zone.zone_name}
            </span>
            <span className="text-xs text-zinc-500 ml-2">{zone.dominant_direction}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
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
        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{zone.shave_instruction}</p>
      )}
    </button>
  );
}
