import os
import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path
from app.core.config import BASE_DIR

def setup_logging():
    # Make logs directory if it doesn't exist
    logs_dir = os.path.join(BASE_DIR, "logs")
    os.makedirs(logs_dir, exist_ok=True)
    
    log_file_path = os.path.join(logs_dir, "app.log")
    
    # Configure root logger
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)-8s | %(name)s:%(filename)s:%(lineno)d - %(message)s",
        handlers=[
            logging.StreamHandler(),  # Logs to stdout/console
            RotatingFileHandler(log_file_path, maxBytes=10*1024*1024, backupCount=5, encoding="utf-8") # Logs to file with 10MB limit and 5 backups
        ]
    )
    
    # Set logging level for specific libraries
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)
    
    logging.info("Logging configured successfully. Outputting to console and %s", log_file_path)

def get_file_extension(filename: str) -> str:
    return os.path.splitext(filename)[1].lower().replace(".", "")
