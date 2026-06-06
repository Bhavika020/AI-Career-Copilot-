import logging
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

# ----------------------------------------------------
# 🚨 Custom Application Exceptions
# ----------------------------------------------------
class AppException(Exception):
    """Base exception class for all custom application errors."""
    def __init__(self, message: str, status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR):
        self.message = message
        self.status_code = status_code
        super().__init__(message)

class FileValidationError(AppException):
    """Raised when file upload validation (size, extension, magic bytes) fails."""
    def __init__(self, message: str):
        super().__init__(message, status_code=status.HTTP_400_BAD_REQUEST)

class PDFParsingException(AppException):
    """Raised when text extraction from a PDF fails completely."""
    def __init__(self, message: str):
        super().__init__(message, status_code=status.HTTP_422_UNPROCESSABLE_ENTITY)

class AIServiceException(AppException):
    """Raised when external AI (Gemini API) interactions fail or time out."""
    def __init__(self, message: str):
        # We return 503 Service Unavailable since it's a transient third-party dependency failure
        super().__init__(message, status_code=status.HTTP_503_SERVICE_UNAVAILABLE)

# ----------------------------------------------------
# 🛠️ Exception Handler Registration
# ----------------------------------------------------
def register_exception_handlers(app: FastAPI):
    """
    Registers global exception handlers to intercept errors at the FastAPI boundary.
    Converts raw Python exceptions into neat, sanitized JSON responses.
    """
    
    # 1. Catch Custom AppExceptions
    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException):
        logging.warning("AppException caught: %s | Status: %d", exc.message, exc.status_code)
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.message}
        )
        
    # 2. Catch FastAPI Request Validation Errors (Pydantic validation failures)
    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        # Extract a clean human-readable list of validation error locations and messages
        errors = []
        for err in exc.errors():
            loc = " -> ".join(str(l) for l in err.get("loc", []))
            msg = err.get("msg", "Invalid value.")
            errors.append(f"Field '{loc}': {msg}")
            
        cleaned_message = " | ".join(errors)
        logging.warning("Request validation failed: %s", cleaned_message)
        
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"detail": f"Validation failed: {cleaned_message}"}
        )
        
    # 3. Catch general unhandled exceptions (The last line of defense)
    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        # We log the complete stack trace internally so developers can fix the bug
        logging.error("Unhandled Exception caught: %s", str(exc), exc_info=True)
        
        # We return a generic message to the client. Never expose raw stack traces to users.
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "An unexpected error occurred on the server. Please try again later."}
        )
