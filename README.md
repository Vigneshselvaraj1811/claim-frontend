# SuperClaims Frontend

React UI for the Claim Processing Pipeline.

---

## Local Development (run both together)

### Step 1 — Start FastAPI backend
```bash
cd claim-pipeline
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

### Step 2 — Start React frontend (new terminal)
```bash
cd claim-frontend
npm install
npm start
```

Open http://localhost:3000 — the UI proxies `/api/*` to `localhost:8000`.

---

## Deploy to Netlify (Frontend) + Render (Backend)

### Backend → Render.com
1. Push `claim-pipeline/` to GitHub
2. Create Web Service on Render, connect repo
3. Set env vars including `GROQ_API_KEY`
4. Copy your Render URL e.g. `https://claim-pipeline.onrender.com`

### Frontend → Netlify
1. Push `claim-frontend/` to GitHub (separate repo or subfolder)
2. Create new site on Netlify, connect repo
3. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `build`
4. Go to **Site settings → Environment variables**, add:
   ```
   REACT_APP_API_URL = https://claim-pipeline.onrender.com
   ```
5. **Important**: Add CORS to your FastAPI backend for the Netlify domain.

### Add CORS to FastAPI (app/main.py)
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-site.netlify.app",   # ← add your Netlify URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Project Structure
```
claim-frontend/
├── public/
│   └── index.html
├── src/
│   ├── App.js       # All components
│   ├── App.css      # All styles
│   └── index.js
├── .env             # REACT_APP_API_URL
├── netlify.toml     # Build + redirect config
└── package.json
```
