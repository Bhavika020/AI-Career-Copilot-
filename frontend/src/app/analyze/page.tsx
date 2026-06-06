"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { uploadResume, analyzeProfile, ApiError } from "@/lib/api";

const ANALYSIS_STEPS = [
  { label: "Parsing Resume", icon: FileText },
  { label: "Extracting Skills", icon: Sparkles },
  { label: "Analyzing Job Requirements", icon: AlertCircle },
  { label: "Comparing Skill Profiles", icon: CheckCircle2 },
  { label: "Generating Career Roadmap", icon: ArrowRight },
];

type UploadState = "idle" | "dragover" | "uploading" | "success" | "error";
type PageState = "input" | "analyzing" | "error";

export default function AnalyzePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>("");
  const [jobDescription, setJobDescription] = useState("");
  const [pageState, setPageState] = useState<PageState>("input");
  const [currentStep, setCurrentStep] = useState(0);
  const [analysisError, setAnalysisError] = useState("");

  const isReadyToAnalyze =
    uploadState === "success" && fileId && jobDescription.trim().length >= 20;

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setUploadState("error");
      setUploadError("Only PDF files are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadState("error");
      setUploadError("File size must be under 5MB.");
      return;
    }
    setSelectedFile(file);
    setUploadState("uploading");
    setUploadError("");
    try {
      const response = await uploadResume(file);
      setFileId(response.file_id);
      setUploadState("success");
    } catch (err) {
      setUploadState("error");
      if (err instanceof ApiError) {
        setUploadError(err.detail);
      } else {
        setUploadError("Failed to upload file. Please try again.");
      }
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setUploadState((prev) => (prev === "success" ? prev : "dragover"));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setUploadState((prev) => (prev === "success" ? prev : "idle"));
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleAnalyze = async () => {
    if (!fileId || !jobDescription.trim()) return;
    setPageState("analyzing");
    setCurrentStep(0);
    setAnalysisError("");

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < ANALYSIS_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 800);

    try {
      const result = await analyzeProfile({
        file_id: fileId,
        job_description: jobDescription,
      });
      clearInterval(stepInterval);
      setCurrentStep(ANALYSIS_STEPS.length);
      sessionStorage.setItem("analysisResult", JSON.stringify(result));
      setTimeout(() => { router.push("/results"); }, 600);
    } catch (err) {
      clearInterval(stepInterval);
      setPageState("error");
      if (err instanceof ApiError) {
        setAnalysisError(err.detail);
      } else {
        setAnalysisError("Analysis failed. Please check if the backend is running.");
      }
    }
  };

  const handleReset = () => {
    setUploadState("idle");
    setSelectedFile(null);
    setFileId(null);
    setUploadError("");
    setJobDescription("");
    setPageState("input");
    setAnalysisError("");
  };

  // ═══ LOADING STATE ═══
  if (pageState === "analyzing") {
    return (
      <main className="bg-grid" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <div style={{
          position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)",
          width: "500px", height: "300px", background: "radial-gradient(ellipse, rgba(20,184,166,0.08) 0%, transparent 70%)",
          pointerEvents: "none", filter: "blur(40px)"
        }} />

        <motion.div
          style={{ maxWidth: "480px", width: "100%", position: "relative", zIndex: 1 }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              style={{ display: "inline-block", marginBottom: "16px" }}
            >
              <Sparkles style={{ width: 32, height: 32, color: "var(--color-accent)" }} />
            </motion.div>
            <h2 className="text-heading" style={{ fontSize: "1.5rem", marginBottom: "8px" }}>Analyzing Your Profile</h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
              Our AI is comparing your resume against the job requirements...
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {ANALYSIS_STEPS.map((step, index) => {
              const isComplete = index < currentStep;
              const isActive = index === currentStep;
              const StepIcon = step.icon;

              return (
                <motion.div
                  key={step.label}
                  style={{
                    display: "flex", alignItems: "center", gap: "16px",
                    padding: "16px", borderRadius: "12px",
                    border: `1px solid ${isComplete ? "rgba(16,185,129,0.2)" : isActive ? "rgba(20,184,166,0.3)" : "var(--color-border)"}`,
                    background: isComplete ? "var(--color-success-muted)" : isActive ? "var(--color-accent-muted)" : "rgba(17,24,39,0.5)",
                    transition: "all 300ms"
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.15, duration: 0.4 }}
                >
                  <div style={{
                    width: "36px", height: "36px", borderRadius: "10px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: isComplete ? "var(--color-success)" : isActive ? "var(--color-accent)" : "var(--color-text-muted)",
                    background: isComplete ? "rgba(16,185,129,0.15)" : isActive ? "rgba(20,184,166,0.15)" : "var(--color-bg-tertiary)",
                  }}>
                    {isComplete ? (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                        <CheckCircle2 style={{ width: 20, height: 20 }} />
                      </motion.div>
                    ) : isActive ? (
                      <Loader2 style={{ width: 20, height: 20, animation: "spin 1s linear infinite" }} />
                    ) : (
                      <StepIcon style={{ width: 16, height: 16 }} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{
                      fontSize: "0.875rem", fontWeight: 500,
                      color: isComplete ? "var(--color-success)" : isActive ? "var(--color-accent)" : "var(--color-text-muted)",
                    }}>
                      {step.label}
                    </span>
                  </div>
                  <span style={{
                    fontSize: "0.75rem", fontFamily: "monospace",
                    color: isComplete ? "rgba(16,185,129,0.7)" : isActive ? "rgba(20,184,166,0.7)" : "rgba(100,116,139,0.5)",
                  }}>
                    {isComplete ? "Done" : isActive ? "Processing..." : "Waiting"}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </main>
    );
  }

  // ═══ ERROR STATE ═══
  if (pageState === "error") {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <motion.div
          className="glass-card"
          style={{ maxWidth: "420px", width: "100%", padding: "40px", textAlign: "center" }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <XCircle style={{ width: 48, height: 48, color: "var(--color-error)", margin: "0 auto 16px" }} />
          <h2 className="text-heading" style={{ fontSize: "1.25rem", marginBottom: "8px" }}>Analysis Failed</h2>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem", marginBottom: "24px" }}>{analysisError}</p>
          <button onClick={handleReset} className="btn-primary">
            Try Again
          </button>
        </motion.div>
      </main>
    );
  }

  // ═══ INPUT STATE ═══
  return (
    <main className="bg-grid" style={{ minHeight: "100vh", paddingTop: "96px", paddingBottom: "64px" }}>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", color: "inherit" }}>
            <Sparkles style={{ width: 20, height: 20, color: "var(--color-accent)" }} />
            <span style={{ fontSize: "1.125rem", fontWeight: 600 }}>Career Copilot</span>
          </Link>
        </div>
      </nav>

      <div className="section-container">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
        >
          {/* Header */}
          <motion.div
            style={{ textAlign: "center", marginBottom: "48px" }}
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
          >
            <h1 className="text-heading" style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", marginBottom: "12px" }}>
              Analyze Your <span className="gradient-text">Career Fit</span>
            </h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "1rem", maxWidth: "520px", margin: "0 auto" }}>
              Upload your resume and paste the job description to get a complete AI-powered analysis.
            </p>
          </motion.div>

          {/* Two-Panel Layout */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "32px", maxWidth: "960px", margin: "0 auto 32px" }}>
            {/* Left: Upload Zone */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: "12px" }}>
                Resume (PDF)
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => uploadState !== "success" && fileInputRef.current?.click()}
                className="glass-card"
                style={{
                  padding: "40px 32px", display: "flex", flexDirection: "column", alignItems: "center",
                  justifyContent: "center", minHeight: "280px", cursor: uploadState === "success" ? "default" : "pointer",
                  transition: "all 200ms",
                  borderColor: uploadState === "dragover" ? "var(--color-accent)" :
                    uploadState === "success" ? "rgba(16,185,129,0.3)" :
                    uploadState === "error" ? "rgba(239,68,68,0.3)" : undefined,
                  background: uploadState === "dragover" ? "rgba(20,184,166,0.05)" : undefined,
                }}
              >
                <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileInput} style={{ display: "none" }} aria-label="Upload resume PDF" />

                <AnimatePresence mode="wait">
                  {uploadState === "idle" || uploadState === "dragover" ? (
                    <motion.div key="idle" style={{ textAlign: "center" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <div style={{
                        width: "64px", height: "64px", borderRadius: "16px", background: "var(--color-bg-tertiary)",
                        border: "1px solid var(--color-border)", display: "flex", alignItems: "center",
                        justifyContent: "center", margin: "0 auto 16px",
                      }}>
                        <Upload style={{ width: 28, height: 28, color: uploadState === "dragover" ? "var(--color-accent)" : "var(--color-text-muted)" }} />
                      </div>
                      <p style={{ fontWeight: 500, marginBottom: "4px" }}>
                        {uploadState === "dragover" ? "Drop your resume here" : "Drag your resume here, or browse"}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Supports PDF up to 5MB</p>
                    </motion.div>
                  ) : uploadState === "uploading" ? (
                    <motion.div key="uploading" style={{ textAlign: "center" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Loader2 style={{ width: 32, height: 32, color: "var(--color-accent)", animation: "spin 1s linear infinite", margin: "0 auto 12px" }} />
                      <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
                        Uploading {selectedFile?.name}...
                      </p>
                    </motion.div>
                  ) : uploadState === "success" ? (
                    <motion.div key="success" style={{ textAlign: "center" }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 25 }}>
                      <CheckCircle2 style={{ width: 40, height: 40, color: "var(--color-success)", margin: "0 auto 12px" }} />
                      <p style={{ fontWeight: 500, marginBottom: "4px" }}>{selectedFile?.name}</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginBottom: "12px" }}>
                        {((selectedFile?.size || 0) / 1024).toFixed(0)} KB
                      </p>
                      <button
                        onClick={(e) => { e.stopPropagation(); setUploadState("idle"); setSelectedFile(null); setFileId(null); }}
                        style={{ fontSize: "0.75rem", color: "var(--color-accent)", background: "none", border: "none", cursor: "pointer" }}
                      >
                        Change file
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div key="error" style={{ textAlign: "center" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <XCircle style={{ width: 40, height: 40, color: "var(--color-error)", margin: "0 auto 12px" }} />
                      <p style={{ color: "var(--color-error)", fontSize: "0.875rem", fontWeight: 500, marginBottom: "4px" }}>{uploadError}</p>
                      <button
                        onClick={(e) => { e.stopPropagation(); setUploadState("idle"); setUploadError(""); }}
                        style={{ fontSize: "0.75rem", color: "var(--color-accent)", background: "none", border: "none", cursor: "pointer" }}
                      >
                        Try again
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Right: JD Input */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.15 } } }}>
              <label htmlFor="jd-input" style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: "12px" }}>
                Job Description
              </label>
              <div className="glass-card" style={{ minHeight: "280px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <textarea
                  id="jd-input"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder={"Paste the full job description here...\n\nInclude required skills, responsibilities, and qualifications for the best analysis."}
                  style={{
                    flex: 1, width: "100%", background: "transparent", color: "var(--color-text-primary)",
                    fontSize: "0.875rem", lineHeight: 1.7, padding: "20px", resize: "none",
                    border: "none", outline: "none", fontFamily: "inherit",
                  }}
                  rows={10}
                />
                <div style={{
                  padding: "12px 20px", borderTop: "1px solid rgba(30,41,59,0.5)",
                  display: "flex", alignItems: "center", justifyContent: "space-between"
                }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                    {jobDescription.length > 0 ? `${jobDescription.length} characters` : "Minimum 20 characters"}
                  </span>
                  {jobDescription.trim().length >= 20 && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{ fontSize: "0.75rem", color: "var(--color-success)", display: "flex", alignItems: "center", gap: "4px" }}
                    >
                      <CheckCircle2 style={{ width: 12, height: 12 }} /> Ready
                    </motion.span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Submit Button */}
          <motion.div
            style={{ display: "flex", justifyContent: "center", marginTop: "16px" }}
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.3 } } }}
          >
            <button
              onClick={handleAnalyze}
              disabled={!isReadyToAnalyze}
              className={`btn-primary ${isReadyToAnalyze ? "glow-pulse" : ""}`}
              style={{ fontSize: "1.05rem", padding: "16px 40px" }}
            >
              <Sparkles style={{ width: 20, height: 20 }} />
              Run AI Analysis
              {isReadyToAnalyze && <ArrowRight style={{ width: 18, height: 18 }} />}
            </button>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
