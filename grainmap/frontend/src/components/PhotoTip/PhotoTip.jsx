/**
 * Camera-viewfinder-style illustrated reference guides per upload angle.
 * Each renders an SVG "photo frame" showing the target head position and
 * which zones will be captured.
 */

const TIPS = {
  front: {
    title: "Straight-on, chin level",
    bullets: [
      "Camera at eye level, arm's length away",
      "Both sides of jaw visible",
      "Neck fully exposed below collar",
    ],
    capturesLabel: "Captures: Z1 Z2 Z3 Z4 Z6",
    Illustration: FrontIllustration,
  },
  left: {
    title: "Turn right — left side forward",
    bullets: [
      "Rotate until left ear faces camera",
      "Full left jawline and neck visible",
      "Don't tilt head up or down",
    ],
    capturesLabel: "Captures: Z1L Z2L Z7",
    Illustration: LeftIllustration,
  },
  right: {
    title: "Turn left — right side forward",
    bullets: [
      "Rotate until right ear faces camera",
      "Full right jawline and neck visible",
      "Don't tilt head up or down",
    ],
    capturesLabel: "Captures: Z1R Z2R Z8",
    Illustration: RightIllustration,
  },
  "chin-up": {
    title: "Tilt head fully back",
    bullets: [
      "Look up at the ceiling",
      "Full underside of jaw exposed",
      "Most important shot for Z5 and Z6",
    ],
    capturesLabel: "Captures: Z5 Z6 Z7 Z8",
    Illustration: ChinUpIllustration,
  },
  "close-up": {
    title: "Close-up of neck (tilted back)",
    bullets: [
      "Same tilt as chin-up, move camera closer",
      "Fill the frame with your neck area",
      "Good lighting — flash is OK",
    ],
    capturesLabel: "Captures: Z5 Z6 (detail)",
    Illustration: CloseUpIllustration,
  },
};

export default function PhotoTip({ stepId }) {
  const tip = TIPS[stepId];
  if (!tip) return null;
  const { title, bullets, capturesLabel, Illustration } = tip;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      {/* Illustration */}
      <div className="bg-zinc-950 flex items-center justify-center py-4 border-b border-zinc-800">
        <Illustration />
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-sm font-semibold text-zinc-200 mb-2">{title}</p>
        <ul className="space-y-1.5 mb-3">
          {bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 mt-1.5" />
              <span className="text-xs text-zinc-400 leading-relaxed">{b}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-zinc-600 font-medium">{capturesLabel}</p>
      </div>
    </div>
  );
}

/* ── Shared helpers ─────────────────────────────────────────── */

function ViewfinderFrame({ children, width = 200, height = 150 }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className="rounded-lg"
    >
      {/* Photo background */}
      <rect width={width} height={height} fill="#0f0f0f" />

      {/* Corner viewfinder marks */}
      {[
        [8, 8], [width - 8, 8], [8, height - 8], [width - 8, height - 8],
      ].map(([cx, cy], i) => {
        const dx = cx < width / 2 ? 1 : -1;
        const dy = cy < height / 2 ? 1 : -1;
        return (
          <g key={i} stroke="#34d399" strokeWidth="1.5" strokeLinecap="round">
            <line x1={cx} y1={cy} x2={cx + dx * 10} y2={cy} />
            <line x1={cx} y1={cy} x2={cx} y2={cy + dy * 10} />
          </g>
        );
      })}

      {/* Content */}
      {children}
    </svg>
  );
}

function ZoneBadge({ x, y, label, color = "#34d399" }) {
  return (
    <g>
      <rect x={x - 10} y={y - 6} width={20} height={12} rx={3}
        fill={color} fillOpacity={0.2} stroke={color} strokeWidth={0.5} strokeOpacity={0.6} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={7}
        fontFamily="system-ui" fill={color} fillOpacity={0.9} fontWeight="600">
        {label}
      </text>
    </g>
  );
}

/* ── Illustrations ──────────────────────────────────────────── */

function FrontIllustration() {
  return (
    <ViewfinderFrame>
      {/* Head */}
      <ellipse cx={100} cy={62} rx={32} ry={38} fill="#27272a" stroke="#52525b" strokeWidth={1} />
      {/* Neck */}
      <rect x={88} y={98} width={24} height={28} rx={3} fill="#27272a" stroke="#52525b" strokeWidth={1} />
      {/* Eyes */}
      <ellipse cx={91} cy={58} rx={5} ry={3.5} fill="#18181b" stroke="#71717a" strokeWidth={0.8} />
      <ellipse cx={109} cy={58} rx={5} ry={3.5} fill="#18181b" stroke="#71717a" strokeWidth={0.8} />
      <circle cx={91} cy={58} r={2} fill="#52525b" />
      <circle cx={109} cy={58} r={2} fill="#52525b" />
      {/* Nose hint */}
      <path d="M98 60 Q96 68 94 70 Q97 72 100 72 Q103 72 106 70 Q104 68 102 60"
        stroke="#3f3f46" strokeWidth={0.8} strokeLinecap="round" fill="none" />
      {/* Mouth */}
      <path d="M93 80 Q100 85 107 80" stroke="#3f3f46" strokeWidth={1} strokeLinecap="round" />

      {/* Zone highlights */}
      {/* Z1 cheeks - subtle fill */}
      <ellipse cx={75} cy={65} rx={12} ry={16} fill="#34d399" fillOpacity={0.08} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.3} />
      <ellipse cx={125} cy={65} rx={12} ry={16} fill="#34d399" fillOpacity={0.08} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.3} />

      {/* Z6 neck highlight */}
      <rect x={89} y={99} width={22} height={26} rx={3} fill="#34d399" fillOpacity={0.12} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.4} />

      {/* Camera icon at bottom */}
      <g transform="translate(91, 132)">
        <rect x={0} y={0} width={18} height={13} rx={2} stroke="#52525b" strokeWidth={1} fill="none" />
        <circle cx={9} cy={6} r={3.5} stroke="#52525b" strokeWidth={1} fill="none" />
        <rect x={6} y={-2} width={6} height={3} rx={1} fill="#52525b" />
      </g>

      {/* Zone labels */}
      <ZoneBadge x={72} y={50} label="Z1" />
      <ZoneBadge x={128} y={50} label="Z1" />
      <ZoneBadge x={100} y={110} label="Z6" color="#fbbf24" />
    </ViewfinderFrame>
  );
}

function LeftIllustration() {
  return (
    <ViewfinderFrame>
      {/* Profile head (left side = facing right in profile) */}
      {/* Head silhouette */}
      <path
        d="M125,28 C125,28 148,34 150,60 C152,82 142,95 130,100 L128,126 L100,126 L100,98 C88,94 78,80 78,62 C78,40 100,26 125,28Z"
        fill="#27272a" stroke="#52525b" strokeWidth={1}
      />
      {/* Eye */}
      <ellipse cx={132} cy={58} rx={5} ry={3.5} fill="#18181b" stroke="#71717a" strokeWidth={0.8} />
      <circle cx={132} cy={58} r={2} fill="#52525b" />
      {/* Nose */}
      <path d="M148 55 Q150 65 146 70" stroke="#3f3f46" strokeWidth={1} strokeLinecap="round" fill="none" />
      {/* Mouth hint */}
      <path d="M142 80 Q146 83 148 80" stroke="#3f3f46" strokeWidth={1} strokeLinecap="round" />

      {/* Z7 neck highlight (left side neck, visible in this angle) */}
      <rect x={101} y={100} width={26} height={24} rx={3} fill="#34d399" fillOpacity={0.15} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.5} />

      {/* Z1 left cheek highlight */}
      <ellipse cx={112} cy={70} rx={14} ry={20} fill="#34d399" fillOpacity={0.08} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.3} />

      {/* Camera arrow from left */}
      <path d="M42 63 L60 63" stroke="#52525b" strokeWidth={1} strokeDasharray="3 2" />
      <path d="M57 60 L62 63 L57 66" stroke="#52525b" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(28, 56)">
        <rect x={0} y={0} width={14} height={10} rx={1.5} stroke="#52525b" strokeWidth={1} fill="none" />
        <circle cx={7} cy={5} r={2.5} stroke="#52525b" strokeWidth={1} fill="none" />
      </g>

      <ZoneBadge x={108} y={58} label="Z1L" />
      <ZoneBadge x={114} y={112} label="Z7" color="#fbbf24" />
    </ViewfinderFrame>
  );
}

function RightIllustration() {
  return (
    <ViewfinderFrame>
      {/* Mirror of left — profile facing left */}
      <path
        d="M75,28 C75,28 52,34 50,60 C48,82 58,95 70,100 L72,126 L100,126 L100,98 C112,94 122,80 122,62 C122,40 100,26 75,28Z"
        fill="#27272a" stroke="#52525b" strokeWidth={1}
      />
      <ellipse cx={68} cy={58} rx={5} ry={3.5} fill="#18181b" stroke="#71717a" strokeWidth={0.8} />
      <circle cx={68} cy={58} r={2} fill="#52525b" />
      <path d="M52 55 Q50 65 54 70" stroke="#3f3f46" strokeWidth={1} strokeLinecap="round" fill="none" />
      <path d="M58 80 Q54 83 52 80" stroke="#3f3f46" strokeWidth={1} strokeLinecap="round" />

      {/* Z8 neck right */}
      <rect x={73} y={100} width={26} height={24} rx={3} fill="#34d399" fillOpacity={0.15} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.5} />

      {/* Z1 right cheek */}
      <ellipse cx={88} cy={70} rx={14} ry={20} fill="#34d399" fillOpacity={0.08} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.3} />

      {/* Camera arrow from right */}
      <path d="M158 63 L140 63" stroke="#52525b" strokeWidth={1} strokeDasharray="3 2" />
      <path d="M143 60 L138 63 L143 66" stroke="#52525b" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(158, 56)">
        <rect x={0} y={0} width={14} height={10} rx={1.5} stroke="#52525b" strokeWidth={1} fill="none" />
        <circle cx={7} cy={5} r={2.5} stroke="#52525b" strokeWidth={1} fill="none" />
      </g>

      <ZoneBadge x={92} y={58} label="Z1R" />
      <ZoneBadge x={86} y={112} label="Z8" color="#fbbf24" />
    </ViewfinderFrame>
  );
}

function ChinUpIllustration() {
  return (
    <ViewfinderFrame>
      {/* Head tilted back — bottom of jaw is now the dominant feature */}
      {/* Skull seen from below-front — oval head, neck exposed */}
      <ellipse cx={100} cy={52} rx={40} ry={30} fill="#27272a" stroke="#52525b" strokeWidth={1} />

      {/* Chin underside — the important area */}
      <path
        d="M72,70 Q75,95 100,100 Q125,95 128,70 Q118,62 100,60 Q82,62 72,70Z"
        fill="#27272a" stroke="#52525b" strokeWidth={1}
      />

      {/* Neck, now exposed below chin */}
      <rect x={84} y={98} width={32} height={30} rx={4} fill="#27272a" stroke="#52525b" strokeWidth={1} />

      {/* Z5 under-jaw — bright highlight, critical area */}
      <path
        d="M72,70 Q75,95 100,100 Q125,95 128,70 Q118,62 100,60 Q82,62 72,70Z"
        fill="#34d399" fillOpacity={0.15} stroke="#34d399" strokeWidth={0.8} strokeOpacity={0.6}
      />

      {/* Z6 front neck */}
      <rect x={85} y={99} width={30} height={28} rx={3}
        fill="#fbbf24" fillOpacity={0.12} stroke="#fbbf24" strokeWidth={0.5} strokeOpacity={0.5} />

      {/* Tilt direction arrow */}
      <path d="M100 18 L100 12" stroke="#34d399" strokeWidth={1.5} strokeLinecap="round" />
      <path d="M97 15 L100 11 L103 15" stroke="#34d399" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={100} y={9} textAnchor="middle" fontSize={6} fontFamily="system-ui" fill="#34d399">tilt back</text>

      <ZoneBadge x={100} y={84} label="Z5" />
      <ZoneBadge x={100} y={114} label="Z6" color="#fbbf24" />
      <ZoneBadge x={64} y={90} label="Z7" color="#a1a1aa" />
      <ZoneBadge x={136} y={90} label="Z8" color="#a1a1aa" />
    </ViewfinderFrame>
  );
}

function CloseUpIllustration() {
  return (
    <ViewfinderFrame>
      {/* Very close — just the neck/chin area, tilted */}
      {/* Chin edge at top */}
      <path d="M50,30 Q75,18 100,16 Q125,18 150,30" stroke="#52525b" strokeWidth={1.5} fill="none" />

      {/* Large neck area filling most of frame */}
      <path
        d="M50,30 Q52,85 60,118 L140,118 Q148,85 150,30 Q125,18 100,16 Q75,18 50,30Z"
        fill="#27272a" stroke="#52525b" strokeWidth={1}
      />

      {/* Z5 under-jaw band at top */}
      <path
        d="M50,30 Q52,55 60,65 L140,65 Q148,55 150,30 Q125,18 100,16 Q75,18 50,30Z"
        fill="#34d399" fillOpacity={0.15} stroke="#34d399" strokeWidth={0.8} strokeOpacity={0.6}
      />

      {/* Z6 center neck */}
      <rect x={75} y={64} width={50} height={50} rx={3}
        fill="#34d399" fillOpacity={0.12} stroke="#34d399" strokeWidth={0.5} strokeOpacity={0.4} />

      {/* "CLOSE UP" indicator */}
      <rect x={68} y={120} width={64} height={14} rx={3} fill="#18181b" stroke="#3f3f46" strokeWidth={0.5} />
      <text x={100} y={130} textAnchor="middle" fontSize={7} fontFamily="system-ui"
        fill="#52525b" letterSpacing="1">CLOSE UP</text>

      <ZoneBadge x={100} y={46} label="Z5" />
      <ZoneBadge x={100} y={90} label="Z6" color="#34d399" />
    </ViewfinderFrame>
  );
}
