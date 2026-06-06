# 🚀 AI Career Copilot — Know Why Recruiters Say No Before They Do

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js 15](https://img.shields.io/badge/Next.js%2015-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![Gemini 2.5 Flash](https://img.shields.io/badge/Gemini%202.5%20Flash-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

AI Career Copilot is a production-grade **Resume-to-Job Fit Analyzer & Skill Gap reporter**. It uses state-of-the-art Generative AI (Gemini 2.5 Flash) combined with classical NLP algorithms (Jaccard similarity coefficient, weighted scoring metrics) to parse PDF resumes, analyze them against target job descriptions, isolate critical skill gaps, and generate customized, step-by-step learning roadmaps and hands-on projects.

---

## ⚡ Key Features

* **Advanced Matching Engine:** Combines Jaccard Similarity (keyword matching) with custom Weighted Skill Math and LLM-powered Semantic Analysis.
* **Granular Skill Gap Analysis:** Categorizes gaps into **Critical Gaps (Must-Have)** and **Nice-to-Have Gaps** based on job description priority.
* **Personalized Development Roadmaps:** Creates a week-by-week learning plan with exact learning topics and curated resources.
* **Practical Project Recommender:** Suggests specific hands-on coding projects targeting the candidate's exact skill gaps, with technology stacks and learning outcomes.
* **Resume Tailoring Tips:** Delivers precise, actionable revisions for formatting, phrasing, and structure.
* **Ultra-Premium Frontend:** Built using Next.js 15, Framer Motion for interactive micro-animations, and dynamic canvas glow effects.

---

## 🏗️ Architecture

```mermaid
graph TD
    User([Job Seeker / Candidate]) -->|Upload PDF Resume| FE[Next.js Client App]
    User -->|Paste Job Description| FE
    FE -->|API: upload-resume| BE[FastAPI App Server]
    BE -->|1. Validate File Signature & Ext| BE_File[Secure Uploads Directory]
    FE -->|2. Request Analysis: analyze| BE
    BE -->|Retrieve Saved PDF| BE_File
    BE -->|3. Extract Text via PDFPlumber| Parser[PDF Parser Service]
    Parser -->|Raw Resume Text| SkillExtractor[Gemini Skill Extractor]
    SkillExtractor -->|JSON Structure| MatchEngine[Multi-Algorithm Matching Engine]
    MatchEngine -->|Jaccard Similarity| Metrics[Matching Scores]
    MatchEngine -->|Weighted Tech/Soft Math| Metrics
    MatchEngine -->|Gemini Semantic Alignment| Metrics
    MatchEngine -->|Isolate Missing Skills| GapAnalyzer[Skill Gap Analyzer]
    GapAnalyzer -->|Critical vs Nice-to-Have Gaps| RecommendationEngine[AI Recommendation Engine]
    RecommendationEngine -->|Roadmap, Projects, Resume Tips| JSONResponse[Final Analysis payload]
    JSONResponse -->|HTTP 200 OK| FE
    FE -->|Render Metrics & Dashboard| User
```

---

## 📂 Project Structure

```text
HACKATHON/
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── api/              # API Endpoints (Endpoints definition)
│   │   ├── core/             # Application config, exceptions, security middleware
│   │   ├── models/           # DB / ORM models (placeholder / extensible)
│   │   ├── schemas/          # Pydantic schemas for request/response serialization
│   │   ├── services/         # Core Logic Services
│   │   │   ├── resume_parser.py
│   │   │   ├── skill_extractor.py
│   │   │   ├── jd_parser.py
│   │   │   ├── matching_engine.py
│   │   │   ├── skill_gap.py
│   │   │   └── recommendation_engine.py
│   │   ├── utils/            # Logging and formatting helpers
│   │   └── main.py           # Application entrypoint & middlewares
│   ├── requirements.txt      # Python dependencies
│   └── .env                  # Backend configuration (API keys, CORS)
│
├── frontend/                 # Next.js 15 Client
│   ├── src/
│   │   ├── app/              # Next.js App Router (Landing, Analyze, Results pages)
│   │   ├── components/       # Reusable UI Components
│   │   ├── lib/              # API Clients and Utilities
│   │   └── types/            # TypeScript definitions
│   ├── package.json          # Node dependencies
│   └── tsconfig.json         # TypeScript configuration
```

---

## 🛠️ Tech Stack & Dependencies

### Backend
* **FastAPI:** High-performance, async Python web framework.
* **Google GenAI SDK:** Direct integration with `gemini-2.5-flash` for high-speed, structured JSON outputs.
* **PDFPlumber & PyPDF2:** Double-layer text extraction from complex, multi-column PDF resumes.
* **Pydantic v2:** Rigid data validation and response model enforcement.

### Frontend
* **Next.js 15:** App router configuration with optimized compilation.
* **Framer Motion:** Declarative animations for smooth state-to-state transitions and page load.
* **Lucide React:** Beautiful, consistent outline icons.
* **Vanilla CSS / TailwindCSS:** Hybrid layout framework with curated dark-mode HSL gradients.

---

## 🚀 Getting Started

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` directory:
   ```env
   APP_NAME="AI Career Copilot API"
   APP_ENV="development"
   GEMINI_API_KEY="your-gemini-api-key-here"
   UPLOAD_DIR="./uploads"
   MAX_FILE_SIZE_MB=5
   ALLOWED_EXTENSIONS=["pdf"]
   CORS_ORIGINS=["http://localhost:3000"]
   ```
5. Run the server using Uvicorn:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend documentation will be accessible at `http://127.0.0.1:8000/docs`.

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🧪 Running Tests

### Backend Unit Tests
Run backend tests to verify endpoints, security boundaries, and parser fallback triggers:
```bash
cd backend
pytest -v
```

---

## 📜 License
This project is open-source and licensed under the [MIT License](LICENSE).
