import { useState, useRef } from "react";
import PhotoTip from "../PhotoTip/PhotoTip";

const STEPS = [
  {
    id: "front",
    label: "Front",
    angleLabel: "front",
    instruction: "Face the camera directly. Keep your chin level. Make sure your neck is fully visible.",
    icon: "⬆",
  },
  {
    id: "left",
    label: "Left Side",
    angleLabel: "left",
    instruction: "Turn your head 45° to your right (so your left side faces the camera). Show your jaw and neck.",
    icon: "←",
  },
  {
    id: "right",
    label: "Right Side",
    angleLabel: "right",
    instruction: "Turn your head 45° to your left (so your right side faces the camera). Show your jaw and neck.",
    icon: "→",
  },
  {
    id: "chin-up",
    label: "Chin Up",
    angleLabel: "chin-up",
    instruction: "Tilt your head back to expose the full underside of your jaw and neck. This is the most important shot.",
    icon: "↑",
  },
];

export default function UploadFlow({ onSubmit }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [photos, setPhotos] = useState({}); // { stepId: File }
  const fileInputRef = useRef(null);

  const step = STEPS[currentStep];
  const isLastStep = currentStep === STEPS.length - 1;
  const hasCurrentPhoto = !!photos[step.id];
  const completedCount = Object.keys(photos).length;

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotos((prev) => ({ ...prev, [step.id]: file }));
    e.target.value = "";
  }

  function handleNext() {
    if (isLastStep) {
      handleAnalyze();
    } else {
      setCurrentStep((s) => s + 1);
    }
  }

  function handleSkip() {
    if (!isLastStep) setCurrentStep((s) => s + 1);
  }

  function handleAnalyze() {
    const entries = Object.entries(photos).map(([stepId, file]) => {
      const s = STEPS.find((s) => s.id === stepId);
      return { file, angleLabel: s.angleLabel };
    });
    onSubmit(entries);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Progress */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            className={`flex-1 h-1 rounded-full transition-colors ${
              i < currentStep
                ? "bg-emerald-500"
                : i === currentStep
                ? "bg-emerald-500/50"
                : "bg-zinc-800"
            }`}
          />
        ))}
      </div>

      {/* Step counter */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-500 font-medium uppercase tracking-widest">
          Step {currentStep + 1} of {STEPS.length}
        </span>
        {currentStep > 0 && (
          <button
            onClick={() => setCurrentStep((s) => s - 1)}
            className="text-xs text-zinc-500 hover:text-zinc-300"
          >
            Back
          </button>
        )}
      </div>

      {/* Step header */}
      <div>
        <h2 className="text-2xl font-bold text-white">{step.label}</h2>
        <p className="text-zinc-400 text-sm mt-1 leading-relaxed">{step.instruction}</p>
      </div>

      {/* Tip diagram */}
      <PhotoTip stepId={step.id} />

      {/* Upload area */}
      {hasCurrentPhoto ? (
        <PhotoPreview
          file={photos[step.id]}
          onRetake={() => {
            setPhotos((prev) => {
              const next = { ...prev };
              delete next[step.id];
              return next;
            });
          }}
        />
      ) : (
        <UploadArea
          onCameraCapture={() => {
            fileInputRef.current.setAttribute("capture", "environment");
            fileInputRef.current.click();
          }}
          onFileUpload={() => {
            fileInputRef.current.removeAttribute("capture");
            fileInputRef.current.click();
          }}
        />
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/heic,image/webp,.heic,.heif"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Navigation */}
      <div className="flex flex-col gap-3">
        {hasCurrentPhoto && (
          <button
            onClick={handleNext}
            className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950 font-semibold py-4 rounded-xl transition-colors"
          >
            {isLastStep ? "Analyze My Grain →" : "Next Photo →"}
          </button>
        )}

        {!isLastStep && (
          <button
            onClick={handleSkip}
            className="w-full text-sm text-zinc-500 hover:text-zinc-300 py-2 transition-colors"
          >
            Skip this angle
          </button>
        )}

        {isLastStep && completedCount >= 1 && !hasCurrentPhoto && (
          <button
            onClick={handleAnalyze}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-4 rounded-xl transition-colors"
          >
            Analyze {completedCount} photo{completedCount !== 1 ? "s" : ""} →
          </button>
        )}
      </div>

      {/* Completed thumbnails */}
      {completedCount > 0 && (
        <div className="flex gap-2 flex-wrap">
          {STEPS.filter((s) => photos[s.id]).map((s) => (
            <div key={s.id} className="relative">
              <img
                src={URL.createObjectURL(photos[s.id])}
                alt={s.label}
                className="w-14 h-14 rounded-lg object-cover border border-zinc-700"
              />
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path d="M1.5 4l1.5 1.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-xs text-zinc-500 text-center mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function UploadArea({ onCameraCapture, onFileUpload }) {
  return (
    <div className="border-2 border-dashed border-zinc-700 rounded-2xl p-6 flex flex-col items-center gap-4">
      <div className="w-14 h-14 rounded-full bg-zinc-800 flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-zinc-400">
          <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
      <button
        onClick={onCameraCapture}
        className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        Take Photo
      </button>
      <button
        onClick={onFileUpload}
        className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        or choose from library
      </button>
    </div>
  );
}

function PhotoPreview({ file, onRetake }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-zinc-700">
      <img
        src={URL.createObjectURL(file)}
        alt="Preview"
        className="w-full max-h-64 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent flex items-end p-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-sm font-medium text-white">Photo captured</span>
          </div>
          <button
            onClick={onRetake}
            className="text-xs text-zinc-400 hover:text-white underline transition-colors"
          >
            Retake
          </button>
        </div>
      </div>
    </div>
  );
}
