import re
import json
import logging
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

from app.core.config import settings
from app.services.skill_extractor import extract_skills_rules

# ----------------------------------------------------
# 📄 Schema for Structured Job Description Output
# ----------------------------------------------------
class ParsedJD(BaseModel):
    required_technical_skills: list[str] = Field(description="Specific technical skills, languages, tools, or frameworks required.")
    required_soft_skills: list[str] = Field(description="Interpersonal, communication, or methodology skills required.")
    responsibilities: list[str] = Field(description="Key responsibilities and duties of the role.")
    experience_requirement: str = Field(description="Years of experience required or career level specified (e.g., '3+ years', 'Entry-level').")

# ----------------------------------------------------
# 🛠️ Rule-Based Fallback Parser
# ----------------------------------------------------
def parse_jd_rules(jd_text: str) -> dict:
    """
    Fallback method that parses job description using basic NLP rules when Gemini is unavailable.
    """
    logging.info("Falling back to Rule-Based Job Description analysis.")
    
    # 1. Extract skills using the existing rule-based extractor
    extracted_skills = extract_skills_rules(jd_text)
    
    # 2. Extract experience using regex search
    # Search for patterns like: "X years", "X+ years", "X-Y years"
    exp_pattern = r"(\b\d+\+?\s*(?:-\s*\d+)?\s*(?:years?|yrs?)\b)"
    match = re.search(exp_pattern, jd_text, re.IGNORECASE)
    experience_str = match.group(1) if match else "Not specified"
    
    # 3. Extract basic responsibilities by splitting lines containing verbs/action words
    responsibilities = []
    for line in jd_text.split("\n"):
        line = line.strip()
        # Look for bullet points or lines starting with typical responsibility keywords
        if line.startswith(("-", "*", "•")) or any(line.lower().startswith(word) for word in ["responsible for", "manage", "build", "develop", "collaborate", "design"]):
            cleaned_bullet = re.sub(r"^[-\*•\s]+", "", line)
            if len(cleaned_bullet) > 10:
                responsibilities.append(cleaned_bullet)
                
    # Keep list short for fallback
    responsibilities = responsibilities[:5]
    if not responsibilities:
        responsibilities = ["Analyze requirements and write clean code", "Collaborate with team members"]
        
    return {
        "required_technical_skills": extracted_skills["technical_skills"],
        "required_soft_skills": extracted_skills["soft_skills"],
        "responsibilities": responsibilities,
        "experience_requirement": experience_str
    }

# ----------------------------------------------------
# 🤖 Gemini-Powered JD Parser
# ----------------------------------------------------
def parse_jd(jd_text: str) -> dict:
    """
    Parses Job Description using Gemini structured generation.
    Returns a dictionary conforming to the ParsedJD schema.
    """
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "YOUR_GEMINI_API_KEY":
        return parse_jd_rules(jd_text)
        
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        prompt = (
            "You are an expert technical recruiter and recruiting coordinator.\n"
            "Analyze the job description provided below. Extract the required technical skills, "
            "soft skills, core responsibilities, and years of experience requested.\n\n"
            f"Job Description Text:\n\"\"\"\n{jd_text}\n\"\"\""
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ParsedJD,
                temperature=0.1,  # Strict, deterministic extraction
            )
        )
        
        result = json.loads(response.text)
        logging.info("Successfully parsed Job Description via Gemini API.")
        return result
        
    except Exception as e:
        logging.error("Gemini JD parsing failed: %s. Reverting to Rule-Based fallback.", str(e), exc_info=True)
        return parse_jd_rules(jd_text)
