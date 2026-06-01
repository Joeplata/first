const TIPS = {
  front: {
    title: "Face forward",
    bullets: ["Camera at eye level", "Good lighting on your neck", "Chin parallel to the floor"],
    diagram: <FrontDiagram />,
  },
  left: {
    title: "Left side",
    bullets: ["Turn right until left ear faces forward", "Jaw and jawline visible", "Don't tilt your head"],
    diagram: <SideDiagram flip={false} />,
  },
  right: {
    title: "Right side",
    bullets: ["Turn left until right ear faces forward", "Jaw and jawline visible", "Don't tilt your head"],
    diagram: <SideDiagram flip={true} />,
  },
  "chin-up": {
    title: "Chin up",
    bullets: ["Tilt head back fully", "Full neck visible", "This is your most important shot"],
    diagram: <ChinUpDiagram />,
  },
};

export default function PhotoTip({ stepId }) {
  const tip = TIPS[stepId];
  if (!tip) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex gap-4">
      <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center">
        {tip.diagram}
      </div>
      <div>
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-2">
          {tip.title}
        </p>
        <ul className="space-y-1">
          {tip.bullets.map((b, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-emerald-400 flex-shrink-0" />
              <span className="text-xs text-zinc-400">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FrontDiagram() {
  return (
    <svg width="48" height="56" viewBox="0 0 48 56" fill="none">
      {/* Head outline */}
      <ellipse cx="24" cy="18" rx="14" ry="16" stroke="#52525b" strokeWidth="1.5" />
      {/* Neck */}
      <path d="M18 32 L18 42 L30 42 L30 32" stroke="#52525b" strokeWidth="1.5" />
      {/* Eyes */}
      <circle cx="19" cy="18" r="2" fill="#71717a" />
      <circle cx="29" cy="18" r="2" fill="#71717a" />
      {/* Camera arrow */}
      <path d="M24 50 L24 46" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 47 L24 44 L27 47" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SideDiagram({ flip }) {
  return (
    <svg width="48" height="56" viewBox="0 0 48 56" fill="none" style={flip ? { transform: "scaleX(-1)" } : {}}>
      {/* Profile head */}
      <path d="M28 4 C28 4 38 8 38 20 C38 30 32 34 24 34" stroke="#52525b" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M28 4 C20 4 14 10 14 20 C14 26 16 30 20 32 L20 42 L30 42 L30 34" stroke="#52525b" strokeWidth="1.5" strokeLinecap="round" />
      {/* Eye */}
      <circle cx="30" cy="18" r="2" fill="#71717a" />
      {/* Arrow */}
      <path d="M8 24 L12 24" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M9 21 L6 24 L9 27" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChinUpDiagram() {
  return (
    <svg width="48" height="56" viewBox="0 0 48 56" fill="none">
      {/* Head tilted back */}
      <ellipse cx="24" cy="22" rx="14" ry="16" stroke="#52525b" strokeWidth="1.5" transform="rotate(-20 24 22)" />
      {/* Neck exposed */}
      <path d="M18 34 L16 46 L32 46 L30 34" stroke="#52525b" strokeWidth="1.5" />
      {/* Arrow up */}
      <path d="M24 8 L24 4" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 7 L24 4 L27 7" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
