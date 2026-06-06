import logging

def analyze_skill_gaps(
    resume_skills: dict[str, list[str]], 
    jd_skills: dict[str, list[str]]
) -> dict:
    """
    Identifies missing skills by comparing candidate skills against job requirements.
    Categorizes gaps into Critical (High Priority) and Nice-to-have (Medium/Low Priority).
    """
    logging.info("Analyzing skill gaps between resume and job description.")
    
    # Lowercase everything for case-insensitive set comparisons
    res_tech = {s.lower().strip() for s in resume_skills.get("technical_skills", [])}
    res_soft = {s.lower().strip() for s in resume_skills.get("soft_skills", [])}
    
    jd_tech = {s.lower().strip() for s in jd_skills.get("required_technical_skills", [])}
    jd_soft = {s.lower().strip() for s in jd_skills.get("required_soft_skills", [])}
    
    # 1. Identify missing technical skills (Critical Gaps)
    # Technical gaps are Critical because they are hard requirements for engineering tasks
    missing_tech_set = jd_tech - res_tech
    
    # 2. Identify missing soft skills (Nice-to-have Gaps)
    # Soft skills are generally trainable, so they are categorized as Nice-to-have/Medium priority
    missing_soft_set = jd_soft - res_soft
    
    # Map back to original casing from the Job Description
    original_jd_tech_map = {s.lower().strip(): s for s in jd_skills.get("required_technical_skills", [])}
    original_jd_soft_map = {s.lower().strip(): s for s in jd_skills.get("required_soft_skills", [])}
    
    missing_technical = [original_jd_tech_map[s] for s in missing_tech_set if s in original_jd_tech_map]
    missing_soft = [original_jd_soft_map[s] for s in missing_soft_set if s in original_jd_soft_map]
    
    # 3. Classify gaps by priority level
    gaps = []
    
    # Add Technical gaps as Critical
    for skill in missing_technical:
        gaps.append({
            "skill_name": skill,
            "category": "Technical",
            "priority": "High (Critical)",
            "impact": "Direct blocker for hands-on tasks in the technical stack."
        })
        
    # Add Soft gaps as Nice-to-have
    for skill in missing_soft:
        gaps.append({
            "skill_name": skill,
            "category": "Soft Skill",
            "priority": "Medium (Nice-to-have)",
            "impact": "Affects team collaboration and operational workflow alignment."
        })
        
    # 4. Generate basic career growth templates based on missing stack
    suggestions = []
    if missing_technical:
        suggestions.append(
            f"Prioritize acquiring expertise in {', '.join(missing_technical[:3])} to qualify for hands-on developer requirements."
        )
    if missing_soft:
        suggestions.append(
            f"Acquire exposure to {', '.join(missing_soft[:2])} to align with the team's working dynamics."
        )
    if not missing_technical and not missing_soft:
        suggestions.append("Outstanding match! Focus on demonstrating hands-on projects containing these technologies in your interview.")
        
    return {
        "missing_skills": missing_technical + missing_soft,
        "detailed_gaps": gaps,
        "career_growth_suggestions": suggestions
    }
