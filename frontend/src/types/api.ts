/**
 * TypeScript interfaces matching the backend Pydantic schemas exactly.
 * These ensure type safety when consuming FastAPI responses.
 * 
 * Source: backend/app/schemas/schemas.py
 */

// ──────────────────────────────────────────────
// Upload Response
// ──────────────────────────────────────────────

export interface UploadResponse {
  message: string;
  file_id: string;
  filename: string;
}

// ──────────────────────────────────────────────
// Analysis Request
// ──────────────────────────────────────────────

export interface AnalysisRequest {
  file_id: string;
  job_description: string;
}

// ──────────────────────────────────────────────
// Analysis Response — Sub-schemas
// ──────────────────────────────────────────────

export interface MatchDetails {
  jaccard_score: number;
  weighted_score: number;
  semantic_score: number;
  recruiter_reasoning: string;
}

export interface SkillGapItem {
  skill_name: string;
  category: string;
  priority: string;
  impact: string;
}

export interface SkillGapSummary {
  missing_skills: string[];
  detailed_gaps: SkillGapItem[];
  career_growth_suggestions: string[];
}

export interface LearningStep {
  topic: string;
  estimated_time: string;
  resources: string[];
}

export interface ProjectIdea {
  title: string;
  description: string;
  technologies: string[];
  learning_outcome: string;
}

export interface RecommendationResponse {
  resume_improvements: string[];
  learning_roadmap: LearningStep[];
  project_recommendations: ProjectIdea[];
  certifications: string[];
}

export interface ExtractedResumeSkills {
  technical_skills: string[];
  soft_skills: string[];
}

export interface ExtractedJDSkills {
  required_technical_skills: string[];
  required_soft_skills: string[];
}

// ──────────────────────────────────────────────
// Full Analysis Response
// ──────────────────────────────────────────────

export interface AnalysisResponse {
  filename: string;
  matching_details: MatchDetails;
  extracted_resume_skills: ExtractedResumeSkills;
  extracted_jd_skills: ExtractedJDSkills;
  skill_gaps: SkillGapSummary;
  recommendations: RecommendationResponse;
}

// ──────────────────────────────────────────────
// Error Response
// ──────────────────────────────────────────────

export interface ErrorResponse {
  detail: string;
}
