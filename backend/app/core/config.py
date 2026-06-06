import os
from pathlib import Path
from pydantic_settings import BaseSettings
import logging

# Set base path
BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    APP_NAME: str = "AI Resume-to-Job Fit Analyzer"
    APP_ENV: str = "development"
    DEBUG: bool = True
    
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    
    GEMINI_API_KEY: str = "YOUR_GEMINI_API_KEY"
    
    MAX_FILE_SIZE_MB: int = 5
    ALLOWED_EXTENSIONS: list[str] = ["pdf"]
    UPLOAD_DIR: str = "uploads"
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]

    class Config:
        env_file = os.path.join(BASE_DIR, ".env")
        env_file_encoding = "utf-8"

# Instantiate settings
settings = Settings()

# Validation for Gemini Key
def check_api_key():
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "YOUR_GEMINI_API_KEY":
        logging.warning("WARNING: GEMINI_API_KEY is not configured or is using the default placeholder in .env. AI recommendations will fail.")
