const CONFIDENCE_CONFIG = {
  high: { color: "text-emerald-400", bg: "bg-emerald-950", border: "border-emerald-800", label: "High Confidence" },
  medium: { color: "text-yellow-400", bg: "bg-yellow-950", border: "border-yellow-800", label: "Medium Confidence" },
  low: { color: "text-red-400", bg: "bg-red-950", border: "border-red-800", label: "Low Confidence" },
};

export default function ZoneCard({ zone, onClose }) {
  const conf = CONFIDENCE_CONFIG[zone.confidence] || CONFIDENCE_CONFIG.low;
  const arrowDeg = zone.direction_degrees;

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-5 relative">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Zone header */}
      <div className="flex items-start gap-3 mb-4 pr-8">
        <DirectionBadge degrees={arrowDeg} conflict={zone.conflict} />
        <div>
          <h3 className="text-base font-semibold text-white">
            {zone.zone_id} — {zone.zone_name}
          </h3>
          <p className="text-sm text-zinc-400 mt-0.5">{zone.dominant_direction}</p>
        </div>
      </div>

      {/* Badges row */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${conf.bg} ${conf.border} border ${conf.color}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {conf.label}
        </span>

        {zone.conflict && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-yellow-950 border border-yellow-800 text-yellow-300">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M5 1L9 8H1L5 1Z" stroke="currentColor" strokeWidth="1" fill="none" />
              <path d="M5 4v2M5 7.5v.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            </svg>
            Conflict Zone
          </span>
        )}

        {zone.visible_irritation && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-red-950 border border-red-800 text-red-300">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
              <circle cx="5" cy="5" r="4" />
            </svg>
            Active Irritation
          </span>
        )}
      </div>

      {/* Conflict description */}
      {zone.conflict && zone.conflict_description && (
        <div className="bg-yellow-950/50 border border-yellow-800/50 rounded-lg px-3 py-2 mb-4">
          <p className="text-xs text-yellow-300 leading-relaxed">{zone.conflict_description}</p>
        </div>
      )}

      {/* Irritation note */}
      {zone.visible_irritation && (
        <div className="bg-red-950/50 border border-red-800/50 rounded-lg px-3 py-2 mb-4">
          <p className="text-xs text-red-300 leading-relaxed">
            Active irritation detected in this zone. Avoid shaving here until healed.
            Apply warm compress and allow 3–5 days before next shave.
          </p>
        </div>
      )}

      {/* Shave instruction */}
      <div>
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-2">Shaving Instruction</p>
        <p className="text-sm text-zinc-200 leading-relaxed">{zone.shave_instruction}</p>
      </div>
    </div>
  );
}

function DirectionBadge({ degrees, conflict }) {
  const color = conflict ? "#f87171" : "#34d399";
  const rad = ((degrees - 90) * Math.PI) / 180;
  const cx = 18;
  const cy = 18;
  const len = 8;
  const x2 = cx + Math.cos(rad) * len;
  const y2 = cy + Math.sin(rad) * len;

  return (
    <div className="flex-shrink-0 w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
      <svg width="36" height="36" viewBox="0 0 36 36">
        <defs>
          <marker id="badge-arrow" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto">
            <path d="M0,0 L5,2.5 L0,5 Z" fill={color} />
          </marker>
        </defs>
        <circle cx={cx} cy={cy} r="8" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.3" />
        <circle cx={cx} cy={cy} r="2" fill={color} fillOpacity="0.5" />
        <line
          x1={cx}
          y1={cy}
          x2={x2}
          y2={y2}
          stroke={color}
          strokeWidth="2"
          markerEnd="url(#badge-arrow)"
        />
      </svg>
    </div>
  );
}
