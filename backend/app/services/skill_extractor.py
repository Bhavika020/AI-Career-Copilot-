import re
import json
import logging
from pydantic import BaseModel
from google import genai
from google.genai import types

from app.core.config import settings

# ----------------------------------------------------
# 📄 Schema for Structured LLM Outputs
# ----------------------------------------------------
class ExtractedSkills(BaseModel):
    technical_skills: list[str]
    soft_skills: list[str]

# ----------------------------------------------------
# 📚 Rule-Based Skills Dictionary (Allowlist)
# ----------------------------------------------------
DEFAULT_SKILL_DATABASE = {
    # Programming Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "golang", "rust", "ruby", "php", "swift", "kotlin", "sql", "html", "css",
    # Frameworks & Libraries
    "fastapi", "django", "flask", "spring boot", "express", "nodejs", "react", "angular", "vue", "nextjs", "numpy", "pandas", "pytorch", "tensorflow", "keras",
    # Tools & Technologies
    "docker", "kubernetes", "git", "github", "jenkins", "terraform", "ansible", "nginx", "apache", "linux", "unix", "bash",
    # Databases
    "postgresql", "mysql", "mongodb", "redis", "sqlite", "cassandra", "elasticsearch", "oracle",
    # Cloud Providers
    "aws", "amazon web services", "gcp", "google cloud", "azure", "microsoft azure", "heroku", "render",
    # Concepts / Architecture
    "rest api", "graphql", "microservices", "ci/cd", "agile", "scrum", "oop", "system design", "machine learning", "data science",
    # Soft Skills
    "communication", "teamwork", "leadership", "problem solving", "critical thinking", "time management", "adaptability", "mentoring"
}

# ----------------------------------------------------
# 🛠️ Approach 1: Rule-Based Skill Extraction
# ----------------------------------------------------
def extract_skills_rules(text: str) -> dict[str, list[str]]:
    """
    Extracts skills using a rule-based allowlist database.
    Performs case-insensitive word-boundary regex matches.
    """
    cleaned_text = text.lower()
    found_skills = set()
    
    # Check for each skill in the dictionary
    for skill in DEFAULT_SKILL_DATABASE:
        # We use \b boundary to prevent partial word matching (e.g. "git" matching "digital")
        # For skills with special characters like c++ or c#, we escape them.
        pattern = r"\b" + re.escape(skill) + r"\b"
        
        # Special handling for c++ and c# since \b doesn't treat '+' or '#' as word chars
        if "+" in skill or "#" in skill:
            pattern = re.escape(skill)
            
        if re.search(pattern, cleaned_text):
            found_skills.add(skill)
            
    # Classify found skills into technical and soft categories for structure
    technical = []
    soft = []
    
    soft_list = {"communication", "teamwork", "leadership", "problem solving", "critical thinking", "time management", "adaptability", "mentoring"}
    
    for s in found_skills:
        # Standardize representation (capitalize first letters)
        standardized = s.title()
        if s in ("aws", "gcp", "sql", "api", "oop", "ci/cd", "css", "html", "orm"):
            standardized = s.upper()
        elif s == "c++":
            standardized = "C++"
        elif s == "c#":
            standardized = "C#"
        elif s == "nodejs":
            standardized = "Node.js"
        elif s == "nextjs":
            standardized = "Next.js"
            
        if s in soft_list:
            soft.append(standardized)
        else:
            technical.append(standardized)
            
    return {
        "technical_skills": technical,
        "soft_skills": soft
    }

# ----------------------------------------------------
# 🤖 Approach 2: Gemini-Powered Skill Extraction
# ----------------------------------------------------
def extract_skills_gemini(text: str) -> dict[str, list[str]]:
    """
    Extracts skills from text using Gemini API.
    Enforces a strict Pydantic JSON schema response.
    """
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "YOUR_GEMINI_API_KEY":
        logging.warning("Gemini API key is not set. Falling back to Rule-Based extraction.")
        return extract_skills_rules(text)
        
    try:
        # Initialize the official Google GenAI Client
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        prompt = (
            "You are an expert ATS (Applicant Tracking System) parser.\n"
            "Analyze the following resume text and extract the technical skills and soft skills.\n"
            "Do not invent skills. Extract only valid skills present or clearly implied in the text.\n\n"
            f"Resume Text:\n\"\"\"\n{text}\n\"\"\""
        )
        
        # Request generation with structured JSON schema enforcement
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ExtractedSkills,
                temperature=0.1,  # Low temperature for precise, deterministic extraction
            )
        )
        
        # Parse JSON output returned by Gemini
        result = json.loads(response.text)
        return result
        
    except Exception as e:
        logging.error("Gemini skill extraction failed: %s. Falling back to Rule-Based.", str(e), exc_info=True)
        return extract_skills_rules(text)
