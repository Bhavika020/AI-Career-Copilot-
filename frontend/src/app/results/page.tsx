"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BookOpen,
  Rocket,
  Award,
  Lightbulb,
  Clock,
  ExternalLink,
  ChevronRight,
  GraduationCap,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AnalysisResponse } from "@/types/api";
import { cn } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

// ─── Animated Counter ───
function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, duration]);
  return count;
}

// ─── Score Ring ───
function ScoreRing({ score, label, sublabel, size = 130 }: { score: number; label: string; sublabel: string; size?: number }) {
  const animatedScore = useCountUp(score);
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const getColor = (s: number) => {
    if (s >= 70) return { stroke: "#10B981", bg: "rgba(16,185,129,0.1)" };
    if (s >= 45) return { stroke: "#F59E0B", bg: "rgba(245,158,11,0.1)" };
    return { stroke: "#EF4444", bg: "rgba(239,68,68,0.1)" };
  };
  const color = getColor(score);

  return (
    <div className="glass-card" style={{ padding: "28px", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-border)" strokeWidth="7" />
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color.stroke} strokeWidth="7" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset} className="score-ring"
            style={{ filter: `drop-shadow(0 0 10px ${color.stroke}50)` }}
          />
        </svg>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontSize: "2rem", fontWeight: 700, color: color.stroke }}>{animatedScore}%</span>
        </div>
      </div>
      <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginTop: "16px" }}>{label}</h3>
      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "2px" }}>{sublabel}</p>
    </div>
  );
}

// ─── Skill Chip ───
function SkillChip({ skill, variant }: { skill: string; variant: "match" | "missing" }) {
  return (
    <motion.span
      className={cn("skill-chip", variant === "match" ? "skill-chip-match" : "skill-chip-missing")}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {variant === "match" ? <CheckCircle2 style={{ width: 14, height: 14 }} /> : <XCircle style={{ width: 14, height: 14 }} />}
      {skill}
    </motion.span>
  );
}

// ═══════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════
export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalysisResponse | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("analysisResult");
    if (!stored) { router.push("/analyze"); return; }
    try { setData(JSON.parse(stored)); } catch { router.push("/analyze"); }
  }, [router]);

  if (!data) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 32, height: 32, border: "2px solid var(--color-accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  const { matching_details, extracted_resume_skills, extracted_jd_skills, skill_gaps, recommendations } = data;

  const allResumeSkills = [...extracted_resume_skills.technical_skills, ...extracted_resume_skills.soft_skills];
  const allJdSkills = [...extracted_jd_skills.required_technical_skills, ...extracted_jd_skills.required_soft_skills];
  const matchingSkills = allResumeSkills.filter((s) => allJdSkills.some((j) => j.toLowerCase() === s.toLowerCase()));
  const missingSkills = skill_gaps.missing_skills;
  const criticalGaps = skill_gaps.detailed_gaps.filter((g) => g.priority.toLowerCase().includes("critical"));
  const niceToHaveGaps = skill_gaps.detailed_gaps.filter((g) => !g.priority.toLowerCase().includes("critical"));

  return (
    <main style={{ minHeight: "100vh", paddingBottom: "80px" }}>
      {/* Navbar */}
      <nav className="navbar" style={{ position: "sticky" }}>
        <div className="navbar-inner">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", color: "inherit" }}>
            <Sparkles style={{ width: 20, height: 20, color: "var(--color-accent)" }} />
            <span style={{ fontSize: "1.125rem", fontWeight: 600 }}>Career Copilot</span>
          </Link>
          <Link href="/analyze" className="btn-secondary" style={{ padding: "8px 20px", fontSize: "0.875rem" }}>
            <ArrowLeft style={{ width: 16, height: 16 }} />
            New Analysis
          </Link>
        </div>
      </nav>

      <div className="section-container" style={{ paddingTop: "40px" }}>
        <motion.div initial="hidden" animate="visible" variants={stagger}>
          {/* Title */}
          <motion.div variants={fadeUp} custom={0} style={{ marginBottom: "24px" }}>
            <h1 className="text-heading" style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", marginBottom: "8px" }}>
              Your Career <span className="gradient-text">Analysis</span>
            </h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem" }}>
              Comprehensive AI-powered job fit assessment and career recommendations.
            </p>
          </motion.div>

          {/* Score Cards */}
          <motion.div variants={fadeUp} custom={1} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "40px" }}>
            <ScoreRing score={Math.round(matching_details.semantic_score)} label="Job Fit Score" sublabel="AI Semantic Match" />
            <ScoreRing score={Math.round(matching_details.weighted_score)} label="Weighted Score" sublabel="Tech & Soft Skills" />
            <ScoreRing score={Math.round(matching_details.jaccard_score)} label="ATS Score" sublabel="Keyword Match" />
          </motion.div>

          {/* Recruiter Reasoning */}
          {matching_details.recruiter_reasoning && (
            <motion.div className="glass-card" style={{ padding: "24px", marginBottom: "40px" }} variants={fadeUp} custom={2}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "10px", background: "var(--color-info-muted)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                }}>
                  <Lightbulb style={{ width: 18, height: 18, color: "var(--color-info)" }} />
                </div>
                <div>
                  <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "6px" }}>Recruiter Perspective</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
                    {matching_details.recruiter_reasoning}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Skill Comparison */}
          <motion.div style={{ marginBottom: "40px" }} variants={fadeUp} custom={3}>
            <h2 className="text-heading" style={{ fontSize: "1.25rem", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Target style={{ width: 20, height: 20, color: "var(--color-accent)" }} />
              Skill Comparison
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div className="glass-card" style={{ padding: "24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                  <CheckCircle2 style={{ width: 16, height: 16, color: "var(--color-success)" }} />
                  <h3 style={{ fontSize: "0.9rem", fontWeight: 600 }}>
                    Matching Skills <span style={{ fontWeight: 400, color: "var(--color-text-muted)" }}>({matchingSkills.length})</span>
                  </h3>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {matchingSkills.length > 0 ? matchingSkills.map((skill, i) => (
                    <motion.div key={skill} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                      <SkillChip skill={skill} variant="match" />
                    </motion.div>
                  )) : <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>No matching skills found.</p>}
                </div>
              </div>
              <div className="glass-card" style={{ padding: "24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                  <XCircle style={{ width: 16, height: 16, color: "var(--color-error)" }} />
                  <h3 style={{ fontSize: "0.9rem", fontWeight: 600 }}>
                    Missing Skills <span style={{ fontWeight: 400, color: "var(--color-text-muted)" }}>({missingSkills.length})</span>
                  </h3>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {missingSkills.length > 0 ? missingSkills.map((skill, i) => (
                    <motion.div key={skill} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                      <SkillChip skill={skill} variant="missing" />
                    </motion.div>
                  )) : <p style={{ fontSize: "0.875rem", color: "var(--color-success)" }}>You have all the required skills! 🎉</p>}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Skill Gap Priority */}
          {skill_gaps.detailed_gaps.length > 0 && (
            <motion.div style={{ marginBottom: "40px" }} variants={fadeUp} custom={4}>
              <h2 className="text-heading" style={{ fontSize: "1.25rem", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
                <AlertTriangle style={{ width: 20, height: 20, color: "var(--color-warning)" }} />
                Skill Gap Priority
              </h2>
              <div className="glass-card" style={{ padding: "24px" }}>
                {criticalGaps.length > 0 && (
                  <div style={{ marginBottom: niceToHaveGaps.length > 0 ? "20px" : 0 }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-error)", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "12px" }}>
                      ● Critical — Must Have
                    </span>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {criticalGaps.map((gap, i) => (
                        <motion.div key={gap.skill_name} style={{
                          display: "flex", alignItems: "center", gap: "16px", padding: "12px 16px",
                          borderRadius: "10px", background: "var(--color-error-muted)", border: "1px solid rgba(239,68,68,0.1)"
                        }} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--color-error)", flexShrink: 0 }} />
                          <div style={{ flex: 1 }}>
                            <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>{gap.skill_name}</span>
                            <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginLeft: "8px" }}>{gap.category}</span>
                          </div>
                          <div style={{ width: "96px", height: "6px", background: "var(--color-bg-tertiary)", borderRadius: "3px", overflow: "hidden" }}>
                            <motion.div style={{ height: "100%", background: "var(--color-error)", borderRadius: "3px" }}
                              initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ delay: i * 0.1 + 0.3, duration: 0.6 }} />
                          </div>
                          <span style={{ fontSize: "0.75rem", color: "var(--color-error)", fontWeight: 500, flexShrink: 0 }}>Critical</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
                {niceToHaveGaps.length > 0 && (
                  <div>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-warning)", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "12px" }}>
                      ○ Nice to Have
                    </span>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {niceToHaveGaps.map((gap, i) => (
                        <motion.div key={gap.skill_name} style={{
                          display: "flex", alignItems: "center", gap: "16px", padding: "12px 16px",
                          borderRadius: "10px", background: "var(--color-warning-muted)", border: "1px solid rgba(245,158,11,0.1)"
                        }} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 + 0.3 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--color-warning)", flexShrink: 0 }} />
                          <div style={{ flex: 1 }}>
                            <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>{gap.skill_name}</span>
                            <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginLeft: "8px" }}>{gap.category}</span>
                          </div>
                          <div style={{ width: "96px", height: "6px", background: "var(--color-bg-tertiary)", borderRadius: "3px", overflow: "hidden" }}>
                            <motion.div style={{ height: "100%", background: "var(--color-warning)", borderRadius: "3px" }}
                              initial={{ width: 0 }} animate={{ width: "60%" }} transition={{ delay: i * 0.1 + 0.5, duration: 0.6 }} />
                          </div>
                          <span style={{ fontSize: "0.75rem", color: "var(--color-warning)", fontWeight: 500, flexShrink: 0 }}>Nice-to-have</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Learning Roadmap */}
          {recommendations.learning_roadmap.length > 0 && (
            <motion.div style={{ marginBottom: "40px" }} variants={fadeUp} custom={5}>
              <h2 className="text-heading" style={{ fontSize: "1.25rem", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
                <BookOpen style={{ width: 20, height: 20, color: "var(--color-accent)" }} />
                Learning Roadmap
              </h2>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: "24px", top: "32px", bottom: "32px", width: "1px", background: "var(--color-border)" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {recommendations.learning_roadmap.map((step, i) => (
                    <motion.div key={step.topic} className="glass-card glass-card-hover"
                      style={{ padding: "20px 24px 20px 60px", position: "relative" }}
                      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }}>
                      <div style={{
                        position: "absolute", left: "15px", top: "24px", width: "20px", height: "20px",
                        borderRadius: "50%", background: "rgba(20,184,166,0.15)", border: "2px solid var(--color-accent)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--color-accent)" }} />
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "12px" }}>
                        <span className="badge" style={{ background: "var(--color-accent-muted)", color: "var(--color-accent)", border: "1px solid rgba(20,184,166,0.2)", fontSize: "0.75rem", padding: "4px 12px" }}>
                          <Clock style={{ width: 12, height: 12 }} />
                          {step.estimated_time}
                        </span>
                        <div style={{ flex: 1, minWidth: "200px" }}>
                          <h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "8px" }}>{step.topic}</h4>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {step.resources.map((resource) => (
                              <span key={resource} style={{
                                display: "inline-flex", alignItems: "center", gap: "4px",
                                fontSize: "0.75rem", color: "var(--color-text-secondary)",
                                background: "var(--color-bg-tertiary)", padding: "4px 10px",
                                borderRadius: "6px", border: "1px solid rgba(30,41,59,0.5)"
                              }}>
                                <ExternalLink style={{ width: 12, height: 12 }} />
                                {resource}
                              </span>
                            ))}
                          </div>
                        </div>
                        <ChevronRight style={{ width: 16, height: 16, color: "var(--color-text-muted)", flexShrink: 0, marginTop: "4px" }} />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Project Recommendations */}
          {recommendations.project_recommendations.length > 0 && (
            <motion.div style={{ marginBottom: "40px" }} variants={fadeUp} custom={6}>
              <h2 className="text-heading" style={{ fontSize: "1.25rem", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Rocket style={{ width: 20, height: 20, color: "var(--color-accent)" }} />
                Recommended Projects
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
                {recommendations.project_recommendations.map((project, i) => (
                  <motion.div key={project.title} className="glass-card glass-card-hover"
                    style={{ padding: "24px", display: "flex", flexDirection: "column" }}
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "12px" }}>
                      <div style={{
                        width: "40px", height: "40px", borderRadius: "10px", background: "var(--color-accent-muted)",
                        border: "1px solid rgba(20,184,166,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}>
                        <Rocket style={{ width: 18, height: 18, color: "var(--color-accent)" }} />
                      </div>
                      <h4 style={{ fontSize: "0.9rem", fontWeight: 600, paddingTop: "8px", lineHeight: 1.3 }}>{project.title}</h4>
                    </div>
                    <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: "16px", flex: 1 }}>
                      {project.description}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
                      {project.technologies.map((tech) => (
                        <span key={tech} className="text-mono" style={{
                          padding: "3px 10px", borderRadius: "6px", background: "var(--color-bg-tertiary)",
                          border: "1px solid rgba(30,41,59,0.5)", color: "var(--color-text-secondary)",
                        }}>
                          {tech}
                        </span>
                      ))}
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "rgba(20,184,166,0.8)", display: "flex", alignItems: "center", gap: "4px" }}>
                      <GraduationCap style={{ width: 12, height: 12 }} />
                      {project.learning_outcome}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Resume Tips + Certifications */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "40px" }}>
            {recommendations.resume_improvements.length > 0 && (
              <motion.div className="glass-card" style={{ padding: "24px" }} variants={fadeUp} custom={7}>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Lightbulb style={{ width: 16, height: 16, color: "var(--color-warning)" }} />
                  Resume Improvements
                </h3>
                <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
                  {recommendations.resume_improvements.map((tip, i) => (
                    <motion.li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "12px", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}
                      initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                      <span style={{
                        width: "22px", height: "22px", borderRadius: "50%", background: "var(--color-warning-muted)",
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px"
                      }}>
                        <span style={{ color: "var(--color-warning)", fontSize: "0.7rem", fontWeight: 700 }}>{i + 1}</span>
                      </span>
                      <span style={{ lineHeight: 1.6 }}>{tip}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
            {recommendations.certifications.length > 0 && (
              <motion.div className="glass-card" style={{ padding: "24px" }} variants={fadeUp} custom={8}>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Award style={{ width: 16, height: 16, color: "var(--color-accent)" }} />
                  Recommended Certifications
                </h3>
                <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
                  {recommendations.certifications.map((cert, i) => (
                    <motion.li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "12px", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}
                      initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                      <Award style={{ width: 16, height: 16, color: "var(--color-accent)", flexShrink: 0, marginTop: "2px" }} />
                      <span style={{ lineHeight: 1.6 }}>{cert}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </div>

          {/* Career Growth */}
          {skill_gaps.career_growth_suggestions.length > 0 && (
            <motion.div className="glass-card" style={{ padding: "24px", marginBottom: "40px", borderColor: "rgba(20,184,166,0.2)" }} variants={fadeUp} custom={9}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Sparkles style={{ width: 16, height: 16, color: "var(--color-accent)" }} />
                Career Growth Insights
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {skill_gaps.career_growth_suggestions.map((suggestion, i) => (
                  <p key={i} style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.7, display: "flex", alignItems: "flex-start", gap: "8px" }}>
                    <ChevronRight style={{ width: 16, height: 16, color: "var(--color-accent)", flexShrink: 0, marginTop: "2px" }} />
                    {suggestion}
                  </p>
                ))}
              </div>
            </motion.div>
          )}

          {/* Bottom CTA */}
          <motion.div style={{ textAlign: "center", paddingTop: "24px", paddingBottom: "32px" }} variants={fadeUp} custom={10}>
            <Link href="/analyze" className="btn-primary" style={{ fontSize: "0.9rem", padding: "12px 32px" }}>
              <ArrowLeft style={{ width: 16, height: 16 }} />
              Run Another Analysis
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
