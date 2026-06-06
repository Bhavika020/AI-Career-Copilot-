import os
from pathlib import Path
from fastapi import HTTPException, status

def sanitize_upload_path(filename: str, sandbox_dir: Path) -> Path:
    """
    Sanitizes the filename to prevent directory traversal and ensures it resolves 
    strictly within the sandbox directory.
    """
    # 1. Strip directories from filename (e.g. ../../../etc/passwd -> passwd)
    safe_name = os.path.basename(filename)
    
    # 2. Resolve final absolute path
    sandbox_path = sandbox_dir.resolve()
    target_path = (sandbox_path / safe_name).resolve()
    
    # 3. Verify target path starts with the sandbox path prefix (with path separator suffix)
    # This prevents partial match bypasses like "/sandbox-malicious" for "/sandbox"
    sandbox_prefix = str(sandbox_path) + os.path.sep
    
    if not str(target_path).startswith(sandbox_prefix):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File upload path traversal detected."
        )
        
    return target_path

def validate_pdf_magic_bytes(header: bytes) -> bool:
    """
    Validates that the file header starts with %PDF magic bytes signature.
    """
    return header.startswith(b"%PDF")
