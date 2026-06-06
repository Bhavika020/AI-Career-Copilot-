import logging
import json
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.core.config import settings

# ----------------------------------------------------
# 📄 Schema for Advanced Semantic Matching
# ----------------------------------------------------
class SemanticMatchResult(BaseModel):
    fit_score: float = Field(description="Overall job fit score from 0.0 to 100.0 based on experience alignment, capabilities, and tech stack match.")
    reasoning: str = Field(description="Short recruiters-style paragraph explaining why the candidate matches or falls short.")

# ----------------------------------------------------
# 1️⃣ Basic Matching (Jaccard Similarity)
# ----------------------------------------------------
def calculate_jaccard_similarity(resume_skills: list[str], jd_skills: list[str]) -> float:
    """
    Computes the standard Jaccard Similarity Coefficient:
    J(A, B) = |A ∩ B| / |A ∪ B|
    Returns a score between 0.0 and 100.0.
    """
    set_resume = {s.lower().strip() for s in resume_skills}
    set_jd = {s.lower().strip() for s in jd_skills}
    
    if not set_jd:  # If job description has no skills listed
        return 0.0
        
    intersection = set_resume & set_jd
    union = set_resume | set_jd
    
    similarity = len(intersection) / len(union) if union else 0.0
    return round(similarity * 100.0, 2)

# ----------------------------------------------------
# 2️⃣ Weighted Matching
# ----------------------------------------------------
def calculate_weighted_score(
    resume_tech: list[str], 
    resume_soft: list[str], 
    jd_tech: list[str], 
    jd_soft: list[str],
    tech_weight: float = 0.75,
    soft_weight: float = 0.25
) -> float:
    """
    Calculates a weighted score where technical skills and soft skills 
    have different impacts on the final match percentage.
    Formula: (Tech Coverage * tech_weight) + (Soft Coverage * soft_weight)
    """
    set_res_tech = {s.lower().strip() for s in resume_tech}
    set_res_soft = {s.lower().strip() for s in resume_soft}
    set_jd_tech = {s.lower().strip() for s in jd_tech}
    set_jd_soft = {s.lower().strip() for s in jd_soft}
    
    # Tech coverage fraction
    tech_intersection = set_res_tech & set_jd_tech
    tech_coverage = len(tech_intersection) / len(set_jd_tech) if set_jd_tech else 1.0
    
    # Soft coverage fraction
    soft_intersection = set_res_soft & set_jd_soft
    soft_coverage = len(soft_intersection) / len(set_jd_soft) if set_jd_soft else 1.0
    
    # If the JD has neither tech nor soft, return 0
    if not set_jd_tech and not set_jd_soft:
        return 0.0
        
    # Standardize weights if they don't sum to 1
    total_w = tech_weight + soft_weight
    w_tech = tech_weight / total_w
    w_soft = soft_weight / total_w
    
    # Adjust weights if one category is completely absent in the JD
    if not set_jd_tech:
        weighted_score = soft_coverage
    elif not set_jd_soft:
        weighted_score = tech_coverage
    else:
        weighted_score = (tech_coverage * w_tech) + (soft_coverage * w_soft)
        
    return round(weighted_score * 100.0, 2)

# ----------------------------------------------------
# 3️⃣ Advanced Matching (Gemini Semantic Scoring)
# ----------------------------------------------------
def calculate_advanced_matching(
    resume_text: str,
    jd_text: str,
    resume_skills: dict[str, list[str]],
    jd_skills: dict[str, list[str]],
    weighted_score: float
) -> dict:
    """
    Advanced matching uses Gemini to compute overall semantic fit score,
    matching experience depth, domain overlap, and outputs a brief recruiter review.
    Falls back to a structural math formula if Gemini is down.
    """
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "YOUR_GEMINI_API_KEY":
        logging.warning("Gemini key is missing. Reverting Advanced Matching to weighted score formula.")
        return {
            "fit_score": weighted_score,
            "reasoning": "Advanced match defaulted to weighted score due to missing LLM credentials."
        }
        
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        prompt = (
            "You are a Senior Technical Recruiter.\n"
            "Compare the candidate's resume text against the target job description.\n"
            "Evaluate:\n"
            "1. Domain alignment (e.g. Frontend vs Devops)\n"
            "2. Skill coverage & stack overlap\n"
            "3. Seniority level alignment (does candidate meet requested years of experience and scope?)\n\n"
            f"Candidate Resume:\n\"\"\"\n{resume_text}\n\"\"\"\n\n"
            f"Job Description:\n\"\"\"\n{jd_text}\n\"\"\"\n\n"
            "Provide the overall fit score (0 to 100) and recruiter reasoning."
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=SemanticMatchResult,
                temperature=0.2,
            )
        )
        
        result = json.loads(response.text)
        return {
            "fit_score": result["fit_score"],
            "reasoning": result["reasoning"]
        }
        
    except Exception as e:
        logging.error("Advanced semantic matching failed: %s. Falling back to static math.", str(e), exc_info=True)
        return {
            "fit_score": weighted_score,
            "reasoning": f"Calculated algorithmically. Tech skill coverage matches {weighted_score}% of the required profiles."
        }
