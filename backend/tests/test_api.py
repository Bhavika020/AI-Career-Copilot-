import io
import os
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

client = TestClient(app)

def test_health_endpoint():
    """
    Verifies that the /health endpoint responds successfully with server status.
    """
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "environment" in data

def test_upload_invalid_extension():
    """
    Verifies that uploading non-pdf files (e.g. text files) is rejected with 400 Bad Request.
    """
    file_payload = {"file": ("test.txt", io.BytesIO(b"Hello World"), "text/plain")}
    response = client.post("/upload-resume", files=file_payload)
    assert response.status_code == 400
    assert "Unsupported file format" in response.json()["detail"]

def test_upload_invalid_magic_bytes():
    """
    Verifies that a text file renamed to .pdf is rejected because its header is not %PDF.
    """
    file_payload = {"file": ("fake.pdf", io.BytesIO(b"Not a PDF header"), "application/pdf")}
    response = client.post("/upload-resume", files=file_payload)
    assert response.status_code == 400
    assert "Invalid file contents" in response.json()["detail"]

def test_upload_valid_pdf():
    """
    Verifies that a valid PDF file upload is accepted, saved, and returns a unique file_id.
    """
    pdf_content = b"%PDF-1.5\n%EOF\nMock PDF Content here"
    file_payload = {"file": ("sample_resume.pdf", io.BytesIO(pdf_content), "application/pdf")}
    
    response = client.post("/upload-resume", files=file_payload)
    assert response.status_code == 201
    data = response.json()
    assert "file_id" in data
    assert data["filename"] == "sample_resume.pdf"
    
    # Clean up generated file from uploads folder
    file_id = data["file_id"]
    saved_path = os.path.join(settings.UPLOAD_DIR, file_id)
    if os.path.exists(saved_path):
        os.remove(saved_path)
