const CONFIDENCE_CONFIG = {
  high:   { color: "text-emerald-400", bg: "bg-emerald-950", border: "border-emerald-800", label: "High Confidence" },
  medium: { color: "text-yellow-400",  bg: "bg-yellow-950",  border: "border-yellow-800",  label: "Medium Confidence" },
  low:    { color: "text-red-400",     bg: "bg-red-950",     border: "border-red-800",     label: "Low Confidence" },
};

const IRRITATION_CONFIG = {
  none:     null,
  mild:     { label: "Mild irritation",     color: "text-orange-300", bg: "bg-orange-950/50", border: "border-orange-800/50", bar: 1 },
  moderate: { label: "Moderate irritation", color: "text-red-300",    bg: "bg-red-950/50",    border: "border-red-800/50",    bar: 2 },
  severe:   { label: "Severe irritation",   color: "text-red-200",    bg: "bg-red-950",       border: "border-red-700",       bar: 3 },
};

export default function ZoneCard({ zone, onClose, onRefine }) {
  const conf = CONFIDENCE_CONFIG[zone.confidence] || CONFIDENCE_CONFIG.low;
  const irritConf = IRRITATION_CONFIG[zone.irritation_level];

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
        <DirectionBadge degrees={zone.direction_degrees} conflict={zone.conflict} />
        <div>
          <h3 className="text-base font-semibold text-white">
            {zone.zone_id} — {zone.zone_name}
          </h3>
          <p className="text-sm text-zinc-400 mt-0.5">{zone.dominant_direction}</p>
        </div>
      </div>

      {/* Badge row */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${conf.bg} ${conf.border} border ${conf.color}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {conf.label}
        </span>

        {zone.conflict && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-yellow-950 border border-yellow-800 text-yellow-300">
            <ConflictIcon />
            Conflict Zone
          </span>
        )}

        {irritConf && (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${irritConf.bg} border ${irritConf.border} ${irritConf.color}`}>
            <IrritationDots count={irritConf.bar} />
            {irritConf.label}
          </span>
        )}
      </div>

      {/* Irritation heatmap bar */}
      {irritConf && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-zinc-500 font-medium">Irritation level</p>
            <p className={`text-xs font-medium ${irritConf.color}`}>{irritConf.label}</p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3].map((bar) => (
              <div
                key={bar}
                className="flex-1 h-2 rounded-full"
                style={{
                  backgroundColor:
                    bar <= irritConf.bar
                      ? bar === 3 ? "#ef4444" : bar === 2 ? "#f97316" : "#fb923c"
                      : "#27272a",
                }}
              />
            ))}
          </div>
          {zone.irritation_description && (
            <p className={`text-xs mt-2 leading-relaxed ${irritConf.color} opacity-80`}>
              {zone.irritation_description}
            </p>
          )}
        </div>
      )}

      {/* Conflict description */}
      {zone.conflict && zone.conflict_description && (
        <div className="bg-yellow-950/50 border border-yellow-800/50 rounded-lg px-3 py-2.5 mb-4">
          <p className="text-xs text-yellow-300 leading-relaxed">{zone.conflict_description}</p>
        </div>
      )}

      {/* Irritation warning */}
      {zone.irritation_level === "severe" && (
        <div className="bg-red-950/60 border border-red-800/60 rounded-lg px-3 py-2.5 mb-4">
          <p className="text-xs text-red-300 font-medium mb-1">Significant irritation detected</p>
          <p className="text-xs text-red-400 leading-relaxed">
            Avoid shaving this zone until healed. Apply warm compresses, keep clean, and allow
            4–7 days before attempting to shave again.
          </p>
        </div>
      )}

      {/* Shave instruction */}
      <div className="mb-4">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-2">
          Shaving Instruction
        </p>
        <p className="text-sm text-zinc-200 leading-relaxed">{zone.shave_instruction}</p>
      </div>

      {/* Refine button */}
      {onRefine && (zone.confidence === "low" || zone.conflict) && (
        <button
          onClick={onRefine}
          className="w-full flex items-center justify-center gap-2 border border-zinc-700 hover:border-emerald-700 hover:bg-emerald-950/20 text-zinc-400 hover:text-emerald-400 text-sm font-medium py-2.5 rounded-xl transition-all"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
            <path d="M4.5 7l1.5 1.5L9.5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Refine this zone with a close-up photo
        </button>
      )}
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
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <defs>
          <marker id="badge-arrow" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto">
            <path d="M0,0 L5,2.5 L0,5 Z" fill={color} />
          </marker>
        </defs>
        <circle cx={cx} cy={cy} r="8" stroke={color} strokeWidth="0.8" strokeOpacity="0.3" />
        <circle cx={cx} cy={cy} r="2" fill={color} fillOpacity="0.5" />
        <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={color} strokeWidth="2" markerEnd="url(#badge-arrow)" />
      </svg>
    </div>
  );
}

function ConflictIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path d="M5 1L9 8H1L5 1Z" stroke="currentColor" strokeWidth="1" />
      <path d="M5 4v2M5 7.2v.6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

function IrritationDots({ count }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3].map((d) => (
        <span
          key={d}
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: "currentColor", opacity: d <= count ? 1 : 0.25 }}
        />
      ))}
    </span>
  );
}
