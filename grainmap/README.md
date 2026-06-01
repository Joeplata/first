# GrainMap

AI-powered personalized shaving guidance. Upload photos of your face and neck — GrainMap maps your hair follicle growth directions across 8 zones and tells you exactly how to shave each one to eliminate irritation and ingrown hairs.

## Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** FastAPI (Python 3.11+)
- **AI:** Anthropic Claude Vision API

## Local Development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
# Opens at http://localhost:5173
```

The frontend Vite dev server proxies `/api` requests to `localhost:8000` automatically.

## Project Structure

```
grainmap/
├── backend/
│   ├── main.py               # FastAPI app, CORS setup
│   ├── routers/analyze.py    # POST /api/analyze endpoint
│   ├── services/claude_service.py  # Claude Vision API integration
│   ├── models/schemas.py     # Pydantic models
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/            # Home, Upload, Results
    │   ├── components/       # UploadFlow, GrainMapView, ZoneCard, PhotoTip
    │   └── api/grainmap.js   # API client
    └── public/zone-diagram.svg
```

## API

### POST /api/analyze

Accepts 1–5 images with corresponding angle labels. Returns a structured grain map.

**Form fields:**
- `files` (multipart): image files (JPEG, PNG, HEIC, WebP, max 10 MB each)
- `angle_labels` (repeated string): one per file — `front`, `left`, `right`, `chin-up`, `close-up`

**Response:**
```json
{
  "success": true,
  "result": {
    "zones": [...],
    "overall_summary": "...",
    "problem_areas": ["Z6"],
    "active_irritation_detected": false,
    "active_irritation_zones": []
  }
}
```

## Deployment

### Backend (Railway)

1. Create a new Railway project, connect this repo
2. Set root directory to `grainmap/backend`
3. Add environment variable: `ANTHROPIC_API_KEY`
4. Set `ALLOWED_ORIGINS` to your Vercel frontend URL

### Frontend (Vercel)

1. Connect repo to Vercel
2. Set root directory to `grainmap/frontend`
3. Add environment variable: `VITE_API_URL=https://your-railway-backend.up.railway.app`
4. Build command: `npm run build`, Output: `dist`

## Privacy

Photos are processed in memory and never stored. The Claude API does not retain images per Anthropic's data policy.
