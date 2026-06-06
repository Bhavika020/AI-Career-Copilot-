import logging
import os
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings, check_api_key
from app.utils.helpers import setup_logging
from app.api.endpoints import router as api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    setup_logging()
    check_api_key()
    
    # Ensure upload directory exists securely
    upload_path = settings.UPLOAD_DIR
    if not os.path.exists(upload_path):
        os.makedirs(upload_path, exist_ok=True)
        logging.info("Created upload directory at: %s", upload_path)
        
    yield
    # Shutdown actions (if any)
    logging.info("Shutting down the application server...")



from app.core.exceptions import register_exception_handlers

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for Resume-to-Job Fit Analyzer with Gemini AI Integration",
    version="1.0.0",
    lifespan=lifespan
)

# Register global exception handlers
register_exception_handlers(app)

# Set up CORS middleware safely (no wildcard *)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],  # Allow list only necessary methods
    allow_headers=["*"],
)

# Custom Middleware for Request Logging and Performance Monitoring
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    method = request.method
    path = request.url.path
    client_ip = request.client.host if request.client else "unknown"
    
    logging.info("Incoming Request: %s %s from IP: %s", method, path, client_ip)
    
    try:
        response = await call_next(request)
        process_time = time.time() - start_time
        logging.info(
            "Request Completed: %s %s | Status: %d | Time: %.4fs", 
            method, path, response.status_code, process_time
        )
        return response
    except Exception as e:
        process_time = time.time() - start_time
        logging.error(
            "Request Failed: %s %s | Time: %.4fs | Error: %s", 
            method, path, process_time, str(e), exc_info=True
        )
        raise

# Register API endpoints
app.include_router(api_router)

@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint to verify that the server is alive and responding.
    """
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "environment": settings.APP_ENV
    }
