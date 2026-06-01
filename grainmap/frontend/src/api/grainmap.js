const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function analyzePhotos(photoEntries) {
  // photoEntries: [{ file: File, angleLabel: string }]
  const formData = new FormData();

  photoEntries.forEach(({ file, angleLabel }) => {
    formData.append("files", file);
    formData.append("angle_labels", angleLabel);
  });

  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let message = "Analysis failed";
    try {
      const err = await response.json();
      message = err.detail || err.error || message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}
