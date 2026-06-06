import requests
import json
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
import io

BASE = "http://127.0.0.1:8000"

# --- Generate a real PDF in memory using reportlab ---
print("Generating a real PDF with resume content...")
buf = io.BytesIO()
c = canvas.Canvas(buf, pagesize=letter)
c.setFont("Helvetica", 12)

resume_lines = [
    "JOHN DOE - Software Engineer",
    "",
    "Skills: Python, FastAPI, Git, Docker, Flask, Django, Communication, Teamwork",
    "",
    "Experience: 2 years of backend development",
    "- Built REST APIs using Python and Flask",
    "- Deployed microservices with Docker containers",
    "- Used Git for version control and CI/CD pipelines",
    "",
    "Education: B.Tech Computer Science, 2024",
    "",
    "Projects:",
    "- E-commerce API backend with Flask and PostgreSQL",
    "- Real-time chat application using WebSockets",
]

y = 750
for line in resume_lines:
    c.drawString(72, y, line)
    y -= 20

c.save()
pdf_bytes = buf.getvalue()
print(f"Generated PDF size: {len(pdf_bytes)} bytes")

# --- Test 1: Upload ---
print("\n" + "=" * 60)
print("TEST 1: Upload valid PDF")
print("=" * 60)

files = {"file": ("john_doe_resume.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
r = requests.post(f"{BASE}/upload-resume", files=files)
print(f"Status: {r.status_code}")
upload_data = r.json()
print(json.dumps(upload_data, indent=2))

if r.status_code != 201:
    print("Upload failed!")
    exit(1)

file_id = upload_data["file_id"]

# --- Test 2: Analyze ---
print("\n" + "=" * 60)
print("TEST 2: Analyze resume vs Job Description")
print("=" * 60)

jd_text = """
Senior Backend Engineer

Required Skills:
- Python and FastAPI
- AWS (EC2, S3, Lambda)  
- PostgreSQL
- Docker and Kubernetes
- CI/CD pipelines

Soft Skills Required:
- Strong communication
- Leadership

Requirements: 3+ years of backend development experience.

Responsibilities:
- Design and build scalable REST APIs
- Manage cloud infrastructure on AWS
- Collaborate with frontend and data science teams
"""

payload = {"file_id": file_id, "job_description": jd_text}
r2 = requests.post(f"{BASE}/analyze", json=payload)
print(f"Status: {r2.status_code}")
result = r2.json()
print(json.dumps(result, indent=2))
