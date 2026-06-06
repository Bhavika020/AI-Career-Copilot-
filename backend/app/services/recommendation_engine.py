import json
import logging
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

from app.core.config import settings

# ----------------------------------------------------
# 📄 Schemas for Structured Recommendations
# ----------------------------------------------------
class LearningStep(BaseModel):
    topic: str = Field(description="The specific skill, tool, or concept to study.")
    estimated_time: str = Field(description="Time required to learn this topic, e.g. '1 week', '4 days'.")
    resources: list[str] = Field(description="2-3 specific high-quality documentation links, websites, or course names.")

class ProjectIdea(BaseModel):
    title: str = Field(description="Catchy name of the project.")
    description: str = Field(description="Overview of the application and what the candidate should implement.")
    technologies: list[str] = Field(description="Specific list of libraries, frameworks, or cloud tools to use.")
    learning_outcome: str = Field(description="Explanation of how this project bridges a critical gap in their resume.")

class AIRecommendations(BaseModel):
    resume_improvements: list[str] = Field(description="Actionable bullet points suggesting improvements to formatting, impact words, or skill listings on their resume.")
    learning_roadmap: list[LearningStep] = Field(description="Step-by-step sequential plan to learn the critical missing technologies.")
    project_recommendations: list[ProjectIdea] = Field(description="Portfolio-grade projects to build to showcase the missing skills to recruiters.")
    certifications: list[str] = Field(description="Valuable industry certifications related to the missing stack (e.g. 'AWS Certified Cloud Practitioner').")

# ----------------------------------------------------
# 🛠️ Static Rule-Based Fallback Generator
# ----------------------------------------------------
def generate_recommendations_fallback(missing_skills: list[str]) -> dict:
    """
    Fallback method that compiles static recommendations when the Gemini API is offline.
    """
    logging.info("Falling back to Rule-Based Recommendations compile.")
    
    improvements = [
        "Include a dedicated 'Technical Skills' section separated by subcategories (Languages, Frameworks, Tools).",
        "Add quantifiable metrics to your project achievements (e.g. 'Reduced latency by 20%', 'Managed stack with 99.9% uptime').",
        "Tailor your profile summary to mention target roles in the JD stack."
    ]
    
    roadmap = []
    projects = []
    certs = []
    
    if not missing_skills:
        roadmap.append({
            "topic": "Advance your existing stack to system design scale",
            "estimated_time": "Ongoing",
            "resources": ["System Design Primer (GitHub)", "FastAPI Official Advanced Docs"]
        })
        projects.append({
            "title": "Production Deployment Optimization",
            "description": "Optimize your existing backend structures to use Redis caching and Docker orchestration.",
            "technologies": ["Docker", "Redis", "FastAPI"],
            "learning_outcome": "Demonstrates high-performance scalability readiness."
        })
        certs.append("AWS Certified Solutions Architect")
    else:
        # Generate basic steps for the first few missing skills
        for skill in missing_skills[:3]:
            roadmap.append({
                "topic": f"Acquire core competencies in {skill}",
                "estimated_time": "1-2 weeks",
                "resources": [f"Official {skill} Documentation", f"FreeCodeCamp {skill} Tutorial"]
            })
            
            projects.append({
                "title": f"{skill} Integration Sandbox",
                "description": f"Build a RESTful web application highlighting core configurations and endpoints using {skill}.",
                "technologies": [skill, "Python"],
                "learning_outcome": f"Bridges the missing technical capability of {skill} in portfolio projects."
            })
            
        certs.append(f"Official {missing_skills[0]} Fundamentals Certificate (if applicable)")
        
    return {
        "resume_improvements": improvements,
        "learning_roadmap": roadmap,
        "project_recommendations": projects,
        "certifications": certs
    }

# ----------------------------------------------------
# 🤖 Gemini Recommendation Generator
# ----------------------------------------------------
def generate_recommendations(
    resume_skills: dict[str, list[str]],
    jd_skills: dict[str, list[str]],
    missing_skills: list[str]
) -> dict:
    """
    Generates personalized, high-value learning roadmaps, projects, and resume improvements 
    using Gemini, based on matching gaps.
    """
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "YOUR_GEMINI_API_KEY":
        return generate_recommendations_fallback(missing_skills)
        
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        prompt = (
            "You are a career development coach and technical mentor.\n"
            "Review the candidate's skills, the job requirements, and the identified missing skills.\n"
            "Provide tailored suggestions.\n\n"
            f"Candidate Skills: {json.dumps(resume_skills)}\n"
            f"Job Requirements: {json.dumps(jd_skills)}\n"
            f"Missing Skills Gaps: {missing_skills}\n\n"
            "Generate:\n"
            "1. Concrete actions to improve their resume layout and descriptions to highlight these skills.\n"
            "2. A sequential, step-by-step learning roadmap focusing on bridging the missing skills.\n"
            "3. Multi-technology portfolio project ideas that force the candidate to integrate these missing skills.\n"
            "4. Highly valuable certifications to validate these skills to HR screeners."
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=AIRecommendations,
                temperature=0.3,  # Slight temperature allows creative, high-value recommendations while keeping structure
            )
        )
        
        result = json.loads(response.text)
        logging.info("Successfully generated personalized recommendations via Gemini API.")
        return result
        
    except Exception as e:
        logging.error("Failed to generate recommendations via Gemini: %s. Reverting to rule-based fallback.", str(e), exc_info=True)
        return generate_recommendations_fallback(missing_skills)
