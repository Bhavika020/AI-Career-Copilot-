import os
import uuid
import logging
from pathlib import Path
from fastapi import APIRouter, File, UploadFile, HTTPException, status

from app.core.config import settings
from app.core.security import sanitize_upload_path, validate_pdf_magic_bytes
from app.utils.helpers import get_file_extension

# Import validation schemas
from app.schemas.schemas import AnalysisRequest, AnalysisResponse, UploadResponse, ErrorResponse

# Import services
from app.services.resume_parser import parse_pdf, PDFParsingError
from app.services.skill_extractor import extract_skills_gemini
from app.services.jd_parser import parse_jd
from app.services.matching_engine import (
    calculate_jaccard_similarity, 
    calculate_weighted_score, 
    calculate_advanced_matching
)
from app.services.skill_gap import analyze_skill_gaps
from app.services.recommendation_engine import generate_recommendations

router = APIRouter()

@router.post("/upload-resume", status_code=status.HTTP_201_CREATED)
async def upload_resume(file: UploadFile = File(...)):
    """
    Endpoint to securely receive a resume PDF file.
    Validates file size, file extension, and magic bytes.
    Saves the file securely under a unique UUID-based filename.
    """
    logging.info("Received file upload request: %s", file.filename)
    
    # 1. Validate File Extension
    ext = get_file_extension(file.filename)
    if ext not in settings.ALLOWED_EXTENSIONS:
        logging.warning("Rejected file upload. Unsupported extension: %s", ext)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format. Only {settings.ALLOWED_EXTENSIONS} are allowed."
        )
    
    # 2. Validate File Size
    # Seek to end of the underlying file object to find size, then restore pointer position
    file.file.seek(0, 2)
    size_bytes = file.file.tell()
    file.file.seek(0)
    
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if size_bytes > max_bytes:
        logging.warning("Rejected file upload. Size %d bytes exceeds limit %d bytes", size_bytes, max_bytes)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File size exceeds the limit of {settings.MAX_FILE_SIZE_MB}MB."
        )
        
    # 3. Validate Magic Bytes (File Header Signature)
    # Read first 4 bytes of PDF
    header = await file.read(4)
    await file.seek(0)  # Reset pointer back to the start
    
    if not validate_pdf_magic_bytes(header):
        logging.warning("Rejected file upload. Magic bytes validation failed for %s", file.filename)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file contents. The file is not a valid PDF document."
        )
        
    # 4. Generate Secure Random Unique Filename
    # We rename the file to a UUID to prevent path manipulation or collision exploits
    unique_filename = f"{uuid.uuid4()}.pdf"
    
    # Get secure path resolved within the sandboxed uploads folder
    upload_dir_path = Path(settings.UPLOAD_DIR).resolve()
    target_file_path = sanitize_upload_path(unique_filename, upload_dir_path)
    
    # 5. Write file chunks to disk safely
    try:
        with open(target_file_path, "wb") as buffer:
            # Read and write in chunks to avoid loading huge files into memory (buffer management)
            while chunk := await file.read(1024 * 64):
                buffer.write(chunk)
                
        logging.info("Saved resume file successfully to %s", target_file_path)
        
        return {
            "message": "Resume uploaded successfully.",
            "file_id": unique_filename,
            "filename": file.filename
        }
        
    except Exception as e:
        logging.error("Failed to write uploaded file to disk: %s", str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save uploaded file on server."
        )

@router.post("/analyze", response_model=AnalysisResponse, status_code=status.HTTP_200_OK)
async def analyze_profile(request: AnalysisRequest):
    """
    Endpoint to process a resume PDF against a target Job Description.
    Runs text extraction, skill matching (Jaccard, Weighted, Semantic), 
    identifies gaps, and compiles development roadmaps.
    """
    logging.info("Starting profile analysis pipeline for file_id: %s", request.file_id)
    
    # 1. Secure Path Resolution & Verification
    upload_dir_path = Path(settings.UPLOAD_DIR).resolve()
    try:
        target_file_path = sanitize_upload_path(request.file_id, upload_dir_path)
    except HTTPException:
        # Re-raise directory traversal warning
        raise
        
    if not os.path.exists(target_file_path):
        logging.warning("Analysis failed. Uploaded file not found: %s", target_file_path)
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested resume file does not exist. Please upload the file again."
        )
        
    # 2. Extract Text from PDF
    try:
        resume_text = parse_pdf(str(target_file_path))
    except PDFParsingError as pe:
        logging.warning("PDF parsing failed during pipeline: %s", str(pe))
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(pe)
        )
        
    # 3. Extract Resume Skills (Gemini with Rule fallback)
    resume_skills = extract_skills_gemini(resume_text)
    
    # 4. Parse Job Description (Gemini with Rule fallback)
    jd_skills = parse_jd(request.job_description)
    
    # 5. Algorithmic Overlaps & Scoring
    # Compile flat lists for Jaccard matching
    flat_resume_skills = resume_skills.get("technical_skills", []) + resume_skills.get("soft_skills", [])
    flat_jd_skills = jd_skills.get("required_technical_skills", []) + jd_skills.get("required_soft_skills", [])
    
    jaccard_score = calculate_jaccard_similarity(flat_resume_skills, flat_jd_skills)
    
    weighted_score = calculate_weighted_score(
        resume_tech=resume_skills.get("technical_skills", []),
        resume_soft=resume_skills.get("soft_skills", []),
        jd_tech=jd_skills.get("required_technical_skills", []),
        jd_soft=jd_skills.get("required_soft_skills", [])
    )
    
    # Semantic Matching (depth and context comparison)
    semantic_match = calculate_advanced_matching(
        resume_text=resume_text,
        jd_text=request.job_description,
        resume_skills=resume_skills,
        jd_skills=jd_skills,
        weighted_score=weighted_score
    )
    
    # 6. Gaps & Suggestions Compilation
    gaps_summary = analyze_skill_gaps(resume_skills, jd_skills)
    
    # 7. Recommendations Generation
    recommendation_summary = generate_recommendations(
        resume_skills=resume_skills,
        jd_skills=jd_skills,
        missing_skills=gaps_summary.get("missing_skills", [])
    )
    
    # Assemble complete response object matching AnalysisResponse schema
    response_data = {
        "filename": request.file_id,
        "matching_details": {
            "jaccard_score": jaccard_score,
            "weighted_score": weighted_score,
            "semantic_score": semantic_match.get("fit_score", 0.0),
            "recruiter_reasoning": semantic_match.get("recruiter_reasoning", "")
        },
        "extracted_resume_skills": resume_skills,
        "extracted_jd_skills": {
            "required_technical_skills": jd_skills.get("required_technical_skills", []),
            "required_soft_skills": jd_skills.get("required_soft_skills", [])
        },
        "skill_gaps": gaps_summary,
        "recommendations": recommendation_summary
    }
    
    logging.info("Pipeline processing completed successfully for file_id: %s", request.file_id)
    return response_data

