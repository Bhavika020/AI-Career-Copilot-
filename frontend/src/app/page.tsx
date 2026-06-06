"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Target,
  Map,
  Lightbulb,
  FileText,
  Cpu,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const features = [
  {
    icon: BarChart3,
    title: "Instant Fit Score",
    description:
      "See how well your resume matches any job description with multi-algorithm scoring.",
  },
  {
    icon: Target,
    title: "Skill Gap Analysis",
    description:
      "Know exactly which skills you're missing — and which ones you already have that matter.",
  },
  {
    icon: Map,
    title: "Career Roadmap",
    description:
      "Get a week-by-week learning plan with curated resources, courses, and project ideas.",
  },
  {
    icon: Lightbulb,
    title: "Smart Recommendations",
    description:
      "AI-generated resume improvements, portfolio projects, and certifications — tailored to your gaps.",
  },
];

const steps = [
  {
    icon: FileText,
    step: "01",
    title: "Upload Resume",
    description: "Drag and drop your PDF resume. We parse it securely in seconds.",
  },
  {
    icon: Cpu,
    step: "02",
    title: "Paste Job Description",
    description: "Copy the job listing you're targeting. Our AI analyzes every requirement.",
  },
  {
    icon: TrendingUp,
    step: "03",
    title: "Get Career Intelligence",
    description: "Receive a complete analysis with scores, gaps, roadmap, and project ideas.",
  },
];

export default function LandingPage() {
  return (
    <main style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* ═══ Navbar ═══ */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", color: "inherit" }}>
            <Sparkles style={{ width: 20, height: 20, color: "var(--color-accent)" }} />
            <span style={{ fontSize: "1.125rem", fontWeight: 600, letterSpacing: "-0.01em" }}>
              Career Copilot
            </span>
          </Link>
          <Link
            href="/analyze"
            style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--color-text-secondary)", textDecoration: "none", transition: "color 200ms" }}
          >
            Start Analysis →
          </Link>
        </div>
      </nav>

      {/* ═══ Hero Section ═══ */}
      <section className="bg-grid" style={{ position: "relative", paddingTop: "160px", paddingBottom: "96px", overflow: "hidden" }}>
        {/* Ambient glow */}
        <div style={{
          position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
          width: "700px", height: "500px", background: "radial-gradient(ellipse, rgba(20,184,166,0.08) 0%, transparent 70%)",
          pointerEvents: "none", filter: "blur(40px)"
        }} />

        <motion.div
          className="section-container"
          style={{ textAlign: "center", position: "relative", zIndex: 1 }}
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeUp} custom={0}>
            <span className="badge" style={{
              background: "var(--color-accent-muted)", border: "1px solid rgba(20,184,166,0.25)",
              color: "var(--color-accent)", marginBottom: "32px", display: "inline-flex"
            }}>
              <Sparkles style={{ width: 14, height: 14 }} />
              AI-Powered Career Intelligence
            </span>
          </motion.div>

          <motion.h1
            className="text-display"
            style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", lineHeight: 1.08, marginBottom: "24px", maxWidth: "800px", marginLeft: "auto", marginRight: "auto" }}
            variants={fadeUp}
            custom={1}
          >
            Know Why Recruiters Say No{" "}
            <span className="gradient-text">Before They Do.</span>
          </motion.h1>

          <motion.p
            style={{ fontSize: "1.2rem", color: "var(--color-text-secondary)", maxWidth: "600px", margin: "0 auto 40px", lineHeight: 1.7 }}
            variants={fadeUp}
            custom={2}
          >
            Upload your resume. Paste the job description. Get AI-powered skill gap
            analysis, career roadmaps, and personalized recommendations — in seconds.
          </motion.p>

          <motion.div
            style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "16px" }}
            variants={fadeUp}
            custom={3}
          >
            <Link href="/analyze" className="btn-primary glow-pulse">
              Analyze My Resume
              <ArrowRight style={{ width: 18, height: 18 }} />
            </Link>
            <a href="#how-it-works" className="btn-secondary">
              How It Works
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══ Features Grid ═══ */}
      <section style={{ padding: "96px 0" }}>
        <motion.div
          className="section-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
        >
          <motion.div style={{ textAlign: "center", marginBottom: "64px" }} variants={fadeUp} custom={0}>
            <h2 className="text-heading" style={{ fontSize: "2rem", marginBottom: "16px" }}>
              Everything you need to{" "}
              <span className="gradient-text">land the role</span>
            </h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "1.1rem", maxWidth: "540px", margin: "0 auto" }}>
              From gap analysis to learning roadmaps — one platform, complete career clarity.
            </p>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                className="glass-card glass-card-hover"
                style={{ padding: "28px" }}
                variants={fadeUp}
                custom={i + 1}
              >
                <div style={{
                  width: "44px", height: "44px", borderRadius: "12px",
                  background: "var(--color-accent-muted)", border: "1px solid rgba(20,184,166,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px"
                }}>
                  <feature.icon style={{ width: 22, height: 22, color: "var(--color-accent)" }} />
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, marginBottom: "8px" }}>{feature.title}</h3>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section id="how-it-works" style={{ padding: "96px 0", background: "rgba(17,24,39,0.4)" }}>
        <motion.div
          className="section-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
        >
          <motion.div style={{ textAlign: "center", marginBottom: "64px" }} variants={fadeUp} custom={0}>
            <h2 className="text-heading" style={{ fontSize: "2rem", marginBottom: "16px" }}>Three steps to career clarity</h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "1.1rem", maxWidth: "480px", margin: "0 auto" }}>
              From upload to actionable insights in under 30 seconds.
            </p>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "24px" }}>
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                className="glass-card"
                style={{ padding: "36px 28px", textAlign: "center", position: "relative" }}
                variants={fadeUp}
                custom={i + 1}
              >
                <span style={{
                  position: "absolute", top: "-14px", left: "50%", transform: "translateX(-50%)",
                  padding: "4px 16px", borderRadius: "9999px",
                  background: "linear-gradient(135deg, #14B8A6, #0EA5E9)",
                  color: "#0A0E1A", fontSize: "0.75rem", fontWeight: 700
                }}>
                  {step.step}
                </span>
                <div style={{
                  width: "52px", height: "52px", borderRadius: "14px",
                  background: "var(--color-bg-tertiary)", border: "1px solid var(--color-border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "8px auto 20px"
                }}>
                  <step.icon style={{ width: 24, height: 24, color: "var(--color-accent)" }} />
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 600, marginBottom: "8px" }}>{step.title}</h3>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ═══ Bottom CTA ═══ */}
      <section style={{ padding: "96px 0" }}>
        <motion.div
          className="section-container"
          style={{ textAlign: "center" }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
        >
          <motion.h2
            className="text-heading"
            style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", marginBottom: "24px" }}
            variants={fadeUp}
            custom={0}
          >
            Stop guessing.{" "}
            <span className="gradient-text">Start landing.</span>
          </motion.h2>
          <motion.p
            style={{ color: "var(--color-text-secondary)", fontSize: "1.1rem", marginBottom: "40px", maxWidth: "480px", margin: "0 auto 40px" }}
            variants={fadeUp}
            custom={1}
          >
            Join thousands of job seekers who analyze their fit before hitting Apply.
          </motion.p>
          <motion.div variants={fadeUp} custom={2}>
            <Link href="/analyze" className="btn-primary glow-pulse" style={{ fontSize: "1.1rem", padding: "16px 40px" }}>
              Get Started — It&apos;s Free
              <ArrowRight style={{ width: 20, height: 20 }} />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer style={{ borderTop: "1px solid var(--color-border)", padding: "32px 0" }}>
        <div className="section-container" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
            <Sparkles style={{ width: 16, height: 16, color: "var(--color-accent)" }} />
            AI Career Copilot
          </div>
          <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
            Built with FastAPI, Gemini AI, and Next.js
          </p>
        </div>
      </footer>
    </main>
  );
}
