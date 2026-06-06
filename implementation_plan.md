# AI Resume-to-Job Fit Analyzer with Skill-Gap Report - Implementation Plan

This implementation plan outlines the professional, scalable, production-inspired backend architecture for our hackathon project. It is structured to serve both as a production blueprint and as an educational guide for a B.Tech CSE student learning backend engineering.

---

## Phase 1: Requirement Analysis & Backend Scope

### 1. Separation of Responsibilities

| Feature / Responsibility | Frontend (Client Side) | Backend (Server Side) - **Our Scope** |
| :--- | :--- | :--- |
| **File Handling** | File selection, drag-and-drop UI, upload progress bar, local preview. | Upload receipt, file size/type validation, secure storage, naming, processing. |
| **Data Flow & State** | Rendering charts, roadmaps, interactive checklist, search inputs. | Processing the PDF text, extracting skills, matching scores, storing outputs, API endpoints. |
| **Security** | Hiding UI components, input field validation patterns (client-side only). | Authentication, token validation, rate-limiting, CORS setup, sanitizing file paths to prevent traversal. |
| **External AI Calls** | (Never call APIs like Gemini directly from client due to key exposure risk). | Orchestrating Gemini API prompts, handling JSON schema parsing, retry logic, error handling. |

### 2. Functional Requirements (FRs)
- **FR-1**: User must be able to upload a Resume in PDF format (up to a configurable limit, e.g., 5MB).
- **FR-2**: System must extract raw text contents of the uploaded PDF securely.
- **FR-3**: System must extract core technical and soft skills from the resume.
- **FR-4**: System must accept a Job Description (JD) text input and extract required skills, experience levels, and responsibilities.
- **FR-5**: Matching engine must calculate a job fit score based on multiple matching methods (Basic, Weighted, Advanced).
- **FR-6**: System must detail the skill gaps (missing skills) and classify them by priority.
- **FR-7**: System must generate structured recommendations: Resume improvements, learning roadmap (with specific milestones), project ideas to bridge gaps, and relevant certifications.
- **FR-8**: API must return clean, structured, validated JSON responses conforming strictly to Pydantic schemas.

### 3. Non-Functional Requirements (NFRs)
- **NFR-1 (Security)**: Clean all file uploads. Validate file magic bytes (headers) to ensure they are true PDFs, not just renamed executable binaries. Strip paths to avoid path traversal.
- **NFR-2 (Reliability)**: Implement robust error handling. If the PDF is corrupted, or the Gemini API is rate-limited/down, fail gracefully with clear HTTP status codes and user-friendly error messages (while logging trace details internally).
- **NFR-3 (Extensibility)**: Clean modular code separation. Keep parsing separate from matching, and keep AI prompting separate from API route definitions.
- **NFR-4 (Performance)**: Parse PDFs using lightweight, fast streaming/buffered libraries. Limit AI payload sizes.

### 4. Data Flow & User Flow
```
[User] -> [Upload Resume PDF & Paste JD Text] -> [API Gateway / CORS / Rate Limiter]
                                                           |
                                                           v
                                                [File Upload Validator]
                                                           |
                                                           v
                                                [Resume PDF Parser Service]
                                                           |
                                                           v
                                            [Skill & Entity Extractor (Gemini/Rule)]
                                                           |
                                                           v
                                                [Matching Engine (Algorithms)]
                                                           |
                                                           v
                                                [AI Recommendation Engine]
                                                           |
                                                           v
                                            [Pydantic Schema Serialization]
                                                           |
                                                           v
                                    [JSON Response (Fit Score, Skill Gap, Roadmap)] -> [User]
```

---

## Phase 2: System Design

### 1. High-Level Architecture (ASCII Diagram)
```
+-----------------------------------------------------------------------------------+
|                                 CLIENT LAYER                                      |
|                          Web Interface (HTML/JS/CSS)                              |
+-----------------------------------------------------------------------------------+
                                    |  (HTTP POST /upload-resume, POST /analyze)
                                    v
+-----------------------------------------------------------------------------------+
|                                 BACKEND LAYER (FastAPI)                           |
|                                                                                   |
|  +------------------------+  +------------------------+  +---------------------+  |
|  |       API Routers      |  |     Core Middlewares   |  |   Security / CORS   |  |
|  |  (routes/endpoints)    |  |  (logging, exceptions) |  |   (rate limiting)   |  |
|  +-----------+------------+  +-----------+------------+  +----------+----------+  |
|              |                           |                          |             |
|              +---------------------------+--------------------------+             |
|                                          |                                        |
|                                          v                                        |
|  +-----------------------------------------------------------------------------+  |
|  |                               SERVICES LAYER                                |  |
|  |                                                                             |  |
|  |  +------------------+   +-------------------+   +------------------------+  |  |
|  |  |  Resume Parser   |   |  Skill Extractor  |   |    Matching Engine     |  |  |
|  |  |  (pdfplumber)    |   |  (Rule + Gemini)  |   | (Cosine/Jaccard/Weigh) |  |  |
|  |  +------------------+   +-------------------+   +------------------------+  |  |
|  |                                                                             |  |
|  |  +----------------------------+       +----------------------------------+  |  |
|  |  | Skill Gap Analyzer         |       | AI Recommendation Engine (Gemini)|  |  |
|  |  +----------------------------+       +----------------------------------+  |  |
|  +-----------------------------------------------------------------------------+  |
|                                          |                                        |
|                                          v                                        |
|  +-----------------------------------------------------------------------------+  |
|  |                             DATA SHAPE LAYER (Pydantic)                     |  |
|  |  Ensures JSON payloads conform exactly to requested structures              |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
                                           |
                                           v
+-----------------------------------------------------------------------------------+
|                                 EXTERNAL SERVICES                                 |
|                       Google Gemini API (Vertex AI/Generative AI)                 |
+-----------------------------------------------------------------------------------+
```

### 2. Request Lifecycle
1. **Client** makes a `POST /analyze` request sending the resume file and target job description.
2. **FastAPI Middleware** intercept the request: check origins (CORS), run rate limits, and check size limitations.
3. **Upload Router** processes the file, calling validation utilities (checking file extension, header magic bytes, and sanitizing output paths).
4. **Parser Service** reads PDF binary contents, parsing pages to clean raw text.
5. **Entity Extractor & JD Analyzer** processes the text to identify candidate and requirement skills.
6. **Matching Engine** computes similarity using intersection, weighted attributes, and advanced criteria (using custom match logic).
7. **Gemini Service** uses structured JSON mode (or structured prompts) to compute missing items, recommendations, and roadmaps.
8. **Pydantic Schemas** format and validate the response structure.
9. **JSON Response** is returned to client with HTTP 200.

---

## Phase 3: Project Structure

We will initialize the directory structure under `c:\Users\HP\OneDrive\Desktop\HACKATHON` as follows:

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                  # Entrypoint for ASGI server (Uvicorn)
│   ├── api/                     # API routers and endpoints
│   │   ├── __init__.py
│   │   ├── endpoints.py         # Routes (/upload-resume, /analyze, /health)
│   │   └── deps.py              # Dependencies (API key validation, security)
│   ├── core/                    # System configurations and security setups
│   │   ├── __init__.py
│   │   ├── config.py            # Environment settings (Pydantic Settings)
│   │   ├── security.py          # CORS setup, path sanitizers, rate limits
│   │   └── exceptions.py        # Global custom exceptions & handlers
│   ├── models/                  # Database models (if any database is added later)
│   │   └── __init__.py
│   ├── schemas/                 # Pydantic schemas for data validation (Request/Response)
│   │   ├── __init__.py
│   │   └── schemas.py
│   ├── services/                # Business logic and AI services
│   │   ├── __init__.py
│   │   ├── resume_parser.py     # PDF reader & cleaner
│   │   ├── skill_extractor.py   # Named entity recognition / skills parser
│   │   ├── jd_parser.py         # JD requirements analyzer
│   │   ├── matching_engine.py   # Algorithmic and weighted scoring
│   │   ├── skill_gap.py         # Gap assessment logic
│   │   └── ai_recommendation.py # Gemini prompting and formatting service
│   └── utils/                   # Shared utility functions
│       ├── __init__.py
│       └── helpers.py           # Logging setup, file formatting, sanitization
├── tests/                       # Unit and API integration tests
│   ├── __init__.py
│   ├── test_parser.py
│   ├── test_engine.py
│   └── test_api.py
├── uploads/                     # Local temporary secure uploads directory
├── logs/                        # Diagnostics and request tracking logs
├── .env                         # Local environment configuration
├── requirements.txt             # Python packages
├── README.md                    # Hackathon Documentation
└── pytest.ini                   # Test config
```

### Folder Responsibilities:
- **`app/api/`**: Handles HTTP contracts. Converts routes to calls to business logic.
- **`app/core/`**: Houses global settings, security middleware, and cross-cutting concerns.
- **`app/schemas/`**: Defines the "contracts" between frontend and backend. Pydantic handles validation automatically.
- **`app/services/`**: The core logic. No HTTP concepts here, only pure python input-output operations.
- **`app/utils/`**: Helper methods like custom logger bootstrap.

---

## Proposed Roadmap & Phase Order

We will step through each of the 19 phases sequentially. In this step, we present the theoretical base of **Phase 1, 2, and 3** to establish the foundation and seek your confirmation to proceed to Phase 4 (Environment Setup).

### Open Questions & Mentorship Focus:
1. **Understanding APIs**: Do you understand the difference between REST endpoints, Request/Response payloads, and API status codes?
2. **System Architecture**: Do you have any questions on how FastAPI acts as the orchestrator and routes requests to specific python files?
3. **Security Awareness**: In hackathons, teams often pass raw files and keys insecurely. We'll build a custom file magic-byte validator and path sanitizer to show proper industrial patterns.

---

## Verification Plan

### Security Verification
- Ensure API keys are loaded via `.env` file, never committed.
- Verify file uploads are limited to `application/pdf` and checked via magic bytes.
- Sanitize all file names dynamically using path basenames to prevent path traversal.
- Test server strictly on `127.0.0.1` during local development (not `0.0.0.0`).

### Automated Tests
- Run `pytest` to test the PDF parser with sample mock PDFs.
- Validate matching algorithms through unit tests with predefined skill sets.
