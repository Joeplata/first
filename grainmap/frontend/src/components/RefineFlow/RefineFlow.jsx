import { useState, useRef, useEffect } from "react";
import { refineZone } from "../../api/grainmap";

const ZONE_GUIDANCE = {
  Z1: {
    photo: "Close-up of your cheek — tilt toward the camera so the cheekbone hair is visible.",
    angle: "cheek-closeup",
  },
  Z2: {
    photo: "Close-up of your jawline — tilt your chin slightly down so the jaw hairs are clear.",
    angle: "jaw-closeup",
  },
  Z3: {
    photo: "Close-up of your upper lip / philtrum area under bright light.",
    angle: "lip-closeup",
  },
  Z4: {
    photo: "Close-up of your chin point — straight on or slightly from below.",
    angle: "chin-closeup",
  },
  Z5: {
    photo: "Tilt your head fully back, close-up of the underside of your chin/jaw.",
    angle: "under-jaw-closeup",
  },
  Z6: {
    photo: "Tilt your head back. Close-up of your throat/neck center — the Adam's apple area.",
    angle: "front-neck-closeup",
  },
  Z7: {
    photo: "Turn right (left side forward). Close-up of the left side of your neck below the jaw.",
    angle: "left-neck-closeup",
  },
  Z8: {
    photo: "Turn left (right side forward). Close-up of the right side of your neck below the jaw.",
    angle: "right-neck-closeup",
  },
};

export default function RefineFlow({ zone, onComplete, onCancel }) {
  const [photos, setPhotos] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const guidance = ZONE_GUIDANCE[zone.zone_id] || {
    photo: "Take a close-up photo of the target area under good lighting.",
    angle: "closeup",
  };

  const reasonText = zone.conflict
    ? `Conflicting hair directions detected — a close-up will help resolve which direction dominates.`
    : `Low confidence — we need a clearer, closer photo to accurately map this zone.`;

  function handleFileChange(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setPhotos((prev) => [...prev, ...files].slice(0, 3));
    e.target.value = "";
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    if (photos.length === 0) return;
    setAnalyzing(true);
    setError(null);

    const entries = photos.map((file) => ({
      file,
      angleLabel: guidance.angle,
    }));

    try {
      const data = await refineZone(entries, [zone.zone_id]);
      if (!data.success) {
        throw new Error(data.error || "Refinement failed. Please try again.");
      }
      // Return updated zones to parent so it can merge them
      onComplete(data.result.zones);
    } catch (err) {
      setError(err.message);
      setAnalyzing(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-40"
        onClick={onCancel}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 border-t border-zinc-700 rounded-t-3xl max-h-[90vh] overflow-y-auto">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-zinc-700" />
        </div>

        <div className="px-5 pb-8 pt-2">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-1">
                Zone Refinement
              </p>
              <h2 className="text-xl font-bold text-white">
                {zone.zone_id} — {zone.zone_name}
              </h2>
            </div>
            <button
              onClick={onCancel}
              className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white mt-1"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Reason */}
          <div className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 mb-5">
            <div className="flex items-start gap-2.5">
              <span className={`text-base mt-0.5 ${zone.conflict ? "text-yellow-400" : "text-red-400"}`}>
                {zone.conflict ? "⚡" : "◎"}
              </span>
              <p className="text-sm text-zinc-300 leading-relaxed">{reasonText}</p>
            </div>
          </div>

          {/* Photo guidance */}
          <div className="mb-5">
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mb-2">
              What to photograph
            </p>
            <div className="bg-zinc-800/50 rounded-xl px-4 py-3">
              <p className="text-sm text-zinc-200 leading-relaxed">{guidance.photo}</p>
              <div className="flex items-center gap-2 mt-3">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-zinc-400">Good lighting — daylight or bright bathroom</span>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-zinc-400">4–5cm from skin, hair clearly visible</span>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-zinc-400">Up to 3 photos for best results</span>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-950 border border-red-800 rounded-xl px-4 py-3 mb-4">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {/* Analyzing state */}
          {analyzing ? (
            <div className="flex flex-col items-center py-8 gap-4">
              <div className="w-12 h-12 rounded-full border-2 border-zinc-700 border-t-emerald-400 animate-spin" />
              <p className="text-sm text-zinc-400">Analyzing close-up...</p>
            </div>
          ) : (
            <>
              {/* Captured photos */}
              {photos.length > 0 && (
                <div className="flex gap-2 mb-4 flex-wrap">
                  {photos.map((file, i) => (
                    <div key={i} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Close-up ${i + 1}`}
                        className="w-20 h-20 rounded-xl object-cover border border-zinc-700"
                      />
                      <button
                        onClick={() => removePhoto(i)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-700 border border-zinc-600 flex items-center justify-center hover:bg-zinc-600"
                      >
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                          <path d="M1 1l6 6M7 1L1 7" stroke="#a1a1aa" strokeWidth="1.2" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  {photos.length < 3 && (
                    <button
                      onClick={() => fileInputRef.current.click()}
                      className="w-20 h-20 rounded-xl border-2 border-dashed border-zinc-700 flex items-center justify-center text-zinc-500 hover:border-zinc-500 hover:text-zinc-400 transition-colors"
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </div>
              )}

              {/* Upload buttons */}
              <div className="flex flex-col gap-2">
                {photos.length === 0 && (
                  <>
                    <button
                      onClick={() => {
                        fileInputRef.current.setAttribute("capture", "environment");
                        fileInputRef.current.click();
                      }}
                      className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                      Take Close-Up Photo
                    </button>
                    <button
                      onClick={() => {
                        fileInputRef.current.removeAttribute("capture");
                        fileInputRef.current.click();
                      }}
                      className="w-full text-sm text-zinc-500 hover:text-zinc-300 py-2 transition-colors"
                    >
                      Choose from library
                    </button>
                  </>
                )}

                {photos.length > 0 && (
                  <button
                    onClick={handleSubmit}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-4 rounded-xl transition-colors"
                  >
                    Refine Zone ({photos.length} photo{photos.length !== 1 ? "s" : ""}) →
                  </button>
                )}

                <button
                  onClick={onCancel}
                  className="w-full text-sm text-zinc-600 hover:text-zinc-400 py-2 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/heic,image/webp,.heic,.heif"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </>
  );
}
