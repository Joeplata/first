import { useState, useRef } from "react";
import PhotoTip from "../PhotoTip/PhotoTip";

const STEPS = [
  {
    id: "front",
    angleLabel: "front",
    label: "Front",
    required: true,
    instruction:
      "Face the camera directly, chin level. Make sure your full neck is visible below the jawline.",
  },
  {
    id: "left",
    angleLabel: "left",
    label: "Left Side",
    required: true,
    instruction:
      "Turn your head to your right until your left ear faces the camera. Show your full left jawline and neck.",
  },
  {
    id: "right",
    angleLabel: "right",
    label: "Right Side",
    required: true,
    instruction:
      "Turn your head to your left until your right ear faces the camera. Show your full right jawline and neck.",
  },
  {
    id: "chin-up",
    angleLabel: "chin-up",
    label: "Chin Up",
    required: true,
    instruction:
      "Tilt your head fully back so the camera sees the underside of your jaw and neck. This is the most important shot for the neck zones.",
  },
  {
    id: "close-up",
    angleLabel: "close-up",
    label: "Neck Close-Up",
    required: false,
    instruction:
      "Optional but helpful: stay tilted back and move the camera closer to fill the frame with just your neck. Captures Z5 and Z6 in detail.",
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
  const requiredCompleted = STEPS.filter((s) => s.required && photos[s.id]).length;
  const allRequiredDone = requiredCompleted === STEPS.filter((s) => s.required).length;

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
    const entries = STEPS.filter((s) => photos[s.id]).map((s) => ({
      file: photos[s.id],
      angleLabel: s.angleLabel,
    }));
    onSubmit(entries);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
              <div
                className={`h-1 w-full rounded-full transition-all ${
                  photos[s.id]
                    ? "bg-emerald-500"
                    : i === currentStep
                    ? "bg-emerald-500/40"
                    : "bg-zinc-800"
                }`}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Step {currentStep + 1} of {STEPS.length}
            {!step.required && (
              <span className="ml-1.5 text-zinc-600">(optional)</span>
            )}
          </span>
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep((s) => s - 1)}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← Back
            </button>
          )}
        </div>
      </div>

      {/* Step header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-2xl font-bold text-white">{step.label}</h2>
          {!step.required && (
            <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-xs text-zinc-400 font-medium">
              Optional
            </span>
          )}
        </div>
        <p className="text-zinc-400 text-sm leading-relaxed">{step.instruction}</p>
      </div>

      {/* Reference illustration */}
      <PhotoTip stepId={step.id} />

      {/* Upload area or preview */}
      {hasCurrentPhoto ? (
        <PhotoPreview
          file={photos[step.id]}
          onRetake={() =>
            setPhotos((prev) => {
              const next = { ...prev };
              delete next[step.id];
              return next;
            })
          }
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

      {/* Hidden input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/heic,image/webp,.heic,.heif"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Action buttons */}
      <div className="flex flex-col gap-2">
        {hasCurrentPhoto && (
          <button
            onClick={handleNext}
            className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950 font-semibold py-4 rounded-xl transition-colors"
          >
            {isLastStep ? "Analyze My Grain →" : "Next →"}
          </button>
        )}

        {/* Skip optional step */}
        {!step.required && !hasCurrentPhoto && (
          <button
            onClick={handleSkip}
            className="w-full text-sm text-zinc-500 hover:text-zinc-300 py-3 transition-colors"
          >
            Skip optional step
          </button>
        )}

        {/* Analyze early if all required are done and we're on an optional step */}
        {!step.required && allRequiredDone && !hasCurrentPhoto && (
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
        <div>
          <p className="text-xs text-zinc-600 mb-2">
            {completedCount} photo{completedCount !== 1 ? "s" : ""} captured
          </p>
          <div className="flex gap-2 flex-wrap">
            {STEPS.filter((s) => photos[s.id]).map((s) => (
              <button
                key={s.id}
                onClick={() => setCurrentStep(STEPS.indexOf(s))}
                className="relative"
              >
                <img
                  src={URL.createObjectURL(photos[s.id])}
                  alt={s.label}
                  className={`w-14 h-14 rounded-lg object-cover border-2 transition-colors ${
                    s.id === step.id
                      ? "border-emerald-500"
                      : "border-zinc-700 hover:border-zinc-500"
                  }`}
                />
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                    <path
                      d="M1.5 4l1.5 1.5L6.5 2"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="text-xs text-zinc-500 text-center mt-1 leading-none">
                  {s.label}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UploadArea({ onCameraCapture, onFileUpload }) {
  return (
    <div className="border-2 border-dashed border-zinc-700 rounded-2xl p-6 flex flex-col items-center gap-4 bg-zinc-900/30">
      <div className="w-14 h-14 rounded-full bg-zinc-800 flex items-center justify-center">
        <CameraIcon className="text-zinc-400" />
      </div>
      <div className="flex flex-col gap-2 w-full">
        <button
          onClick={onCameraCapture}
          className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <CameraIcon size={18} />
          Take Photo
        </button>
        <button
          onClick={onFileUpload}
          className="w-full text-sm text-zinc-500 hover:text-zinc-300 py-2 transition-colors"
        >
          Choose from library
        </button>
      </div>
    </div>
  );
}

function PhotoPreview({ file, onRetake }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-zinc-700">
      <img
        src={URL.createObjectURL(file)}
        alt="Preview"
        className="w-full max-h-56 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent flex items-end p-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path
                  d="M2 5l2 2 4-4"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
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

function CameraIcon({ size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
