from app.services.matching_engine import calculate_jaccard_similarity, calculate_weighted_score
from app.services.skill_gap import analyze_skill_gaps

def test_jaccard_similarity():
    # Test case 1: Perfect match
    skills_a = ["Python", "FastAPI"]
    skills_b = ["Python", "FastAPI"]
    assert calculate_jaccard_similarity(skills_a, skills_b) == 100.0
    
    # Test case 2: Half overlap
    # Intersection = ["Python"] (Size: 1)
    # Union = ["Python", "FastAPI", "Go"] (Size: 3)
    # 1/3 = 33.33%
    skills_a = ["Python", "FastAPI"]
    skills_b = ["Python", "Go"]
    assert calculate_jaccard_similarity(skills_a, skills_b) == 33.33
    
    # Test case 3: Zero overlap
    skills_a = ["Python"]
    skills_b = ["Java"]
    assert calculate_jaccard_similarity(skills_a, skills_b) == 0.0

def test_weighted_score():
    # JD: Tech: [Python, FastAPI, AWS], Soft: [Communication]
    # Resume: Tech: [Python], Soft: [Communication]
    # Tech Coverage: 1/3 = 33.33%
    # Soft Coverage: 1/1 = 100%
    # Score: (0.75 * 33.33) + (0.25 * 100) = 25.0 + 25.0 = 50.0%
    jd_tech = ["Python", "FastAPI", "AWS"]
    jd_soft = ["Communication"]
    
    res_tech = ["Python"]
    res_soft = ["Communication"]
    
    score = calculate_weighted_score(
        resume_tech=res_tech,
        resume_soft=res_soft,
        jd_tech=jd_tech,
        jd_soft=jd_soft
    )
    assert score == 50.0

def test_skill_gap_analysis():
    resume_skills = {
        "technical_skills": ["Python", "Git"],
        "soft_skills": ["Teamwork"]
    }
    jd_skills = {
        "required_technical_skills": ["Python", "FastAPI", "AWS"],
        "required_soft_skills": ["Teamwork", "Leadership"]
    }
    
    result = analyze_skill_gaps(resume_skills, jd_skills)
    
    assert "FastAPI" in result["missing_skills"]
    assert "AWS" in result["missing_skills"]
    assert "Leadership" in result["missing_skills"]
    assert "Python" not in result["missing_skills"]
    
    # Check priority categorization
    detailed_gaps = result["detailed_gaps"]
    categories = {item["skill_name"]: item["priority"] for item in detailed_gaps}
    
    assert categories["FastAPI"] == "High (Critical)"
    assert categories["Leadership"] == "Medium (Nice-to-have)"
