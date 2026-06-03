const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function handleResponse(response) {
  if (!response.ok) {
    let message = "Request failed";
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

export async function analyzePhotos(photoEntries) {
  // photoEntries: [{ file: File, angleLabel: string }]
  const formData = new FormData();
  photoEntries.forEach(({ file, angleLabel }) => {
    formData.append("files", file);
    formData.append("angle_labels", angleLabel);
  });

  return handleResponse(
    await fetch(`${API_BASE}/api/analyze`, { method: "POST", body: formData })
  );
}

export async function refineZone(photoEntries, focusZoneIds) {
  // photoEntries: [{ file: File, angleLabel: string }]
  // focusZoneIds: string[] e.g. ["Z6", "Z7"]
  const formData = new FormData();
  photoEntries.forEach(({ file, angleLabel }) => {
    formData.append("files", file);
    formData.append("angle_labels", angleLabel);
  });
  focusZoneIds.forEach((id) => formData.append("focus_zone_ids", id));

  return handleResponse(
    await fetch(`${API_BASE}/api/refine`, { method: "POST", body: formData })
  );
}
