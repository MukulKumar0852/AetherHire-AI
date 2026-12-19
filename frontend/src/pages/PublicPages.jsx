
import { useState } from "react";
import API_BASE_URL from "../config/api";
import {
  Link,
  NavLink,
  Outlet,
} from "react-router-dom";

import {
  FaArrowRight,
  FaBrain,
  FaBriefcase,
  FaComments,
  FaFileAlt,
  FaShieldAlt,
  FaBullseye,
  FaEnvelope,
  FaGraduationCap,
  FaUserTie,
  FaRoute,
  FaLightbulb,
} from "react-icons/fa";

import "./PublicPages.css";

// ======================================
// HOME PAGE FEATURE DATA
// ======================================

const features = [
  {
    icon: <FaFileAlt />,
    title: "AI Resume Analyzer",
    description:
      "Analyze your resume, review your ATS score, identify missing skills, and receive actionable improvement suggestions.",
  },
  {
    icon: <FaBullseye />,
    title: "ATS Insights",
    description:
      "Understand your resume's strengths and discover areas that may need improvement for your target opportunities.",
  },
  {
    icon: <FaComments />,
    title: "AI Career Assistant",
    description:
      "Get help with career questions, technical learning, and professional development through an AI-powered assistant.",
  },
  {
    icon: <FaBriefcase />,
    title: "AI Interview Agent",
    description:
      "Generate role-focused HR and technical interview questions to support your interview preparation.",
  },
  {
    icon: <FaBrain />,
    title: "Personalized Career Roadmap",
    description:
      "Explore AI-generated career guidance, learning priorities, and practical next steps based on your resume.",
  },
  {
    icon: <FaShieldAlt />,
    title: "One Career Workspace",
    description:
      "Access your career development tools through one organized dashboard and personal account.",
  },
];

// ======================================
// PUBLIC LAYOUT
// ======================================

export function PublicLayout() {
  return (
    <div className="public-site">
      <header className="public-header">
        <div className="public-header-inner">
          <Link
            to="/"
            className="public-brand"
            aria-label="AetherHire AI home"
          >
            <span className="public-brand-symbol">A</span>

            <span className="public-brand-copy">
              <strong>
                AetherHire <span>AI</span>
              </strong>
              <small>Career Intelligence Platform</small>
            </span>
          </Link>

          <nav
            className="public-nav"
            aria-label="Main navigation"
          >
            <NavLink to="/" end>
              Home
            </NavLink>

            <NavLink to="/about">
              About
            </NavLink>

            <NavLink to="/contact">
              Contact
            </NavLink>
          </nav>

          <div className="public-header-actions">
            <Link
              to="/login"
              className="public-login-link"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="public-button public-button-small"
            >
              Get Started <FaArrowRight />
            </Link>
          </div>
        </div>
      </header>

      <main className="public-main">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="public-footer-inner">
          <div className="public-footer-brand">
            <Link to="/" className="public-brand">
              <span className="public-brand-symbol">A</span>

              <span className="public-brand-copy">
                <strong>
                  AetherHire <span>AI</span>
                </strong>
                <small>Build your next career move.</small>
              </span>
            </Link>

            <p>
              AI-powered tools to help individuals
              improve resumes, prepare for interviews,
              and plan their career development.
            </p>
          </div>

          <div className="public-footer-links">
            <strong>Explore</strong>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="public-footer-links">
            <strong>Legal</strong>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/login">Sign in</Link>
          </div>
        </div>

        <div className="public-footer-bottom">
          <span>
            Â© {new Date().getFullYear()} AetherHire AI
          </span>
          <span>Built to support your career journey.</span>
        </div>
      </footer>
    </div>
  );
}

// ======================================
// HOME PAGE
// ======================================

export function Home() {
  return (
    <div className="public-container">

      {/* HERO SECTION */}

      <section className="public-hero">
        <div className="public-hero-copy">
          <span className="public-eyebrow">
            AI-POWERED CAREER INTELLIGENCE
          </span>

          <h1>
            Your Career. Your Potential.
            <span> Powered by AI.</span>
          </h1>

          <p className="public-hero-description">
            Make your next career move with confidence.
            Analyze your resume, discover skill gaps,
            prepare for interviews, and build a
            personalized career roadmap with AetherHire AI.
          </p>

          <div className="public-hero-actions">
            <Link
              to="/register"
              className="public-button"
            >
              Get Started <FaArrowRight />
            </Link>

            <a
              href="#platform-features"
              className="public-secondary-button"
            >
              Explore Features
            </a>
          </div>

          <div className="public-hero-note">
            AI Resume Analysis. Interview Preparation.
            Career Guidance.
          </div>
        </div>

        {/* AI WORKSPACE PREVIEW */}

        <div className="public-hero-visual">
          <div className="public-visual-glow" />

          <div className="public-preview-card">
            <div className="public-preview-top">
              <div>
                <span className="public-preview-label">
                  YOUR AI CAREER WORKSPACE
                </span>
                <h3>Career Overview</h3>
              </div>

              <span className="public-preview-indicator">
                AI
              </span>
            </div>

            <div className="public-preview-feature">
              <span className="public-preview-icon">
                <FaFileAlt />
              </span>

              <div>
                <strong>AI Resume Analyzer</strong>
                <small>
                  Review strengths and skill gaps
                </small>
              </div>

              <FaArrowRight className="public-preview-arrow" />
            </div>

            <div className="public-preview-feature">
              <span className="public-preview-icon">
                <FaComments />
              </span>

              <div>
                <strong>AI Career Assistant</strong>
                <small>
                  Get career-related guidance
                </small>
              </div>

              <FaArrowRight className="public-preview-arrow" />
            </div>

            <div className="public-preview-feature">
              <span className="public-preview-icon">
                <FaBriefcase />
              </span>

              <div>
                <strong>Interview Agent</strong>
                <small>
                  Practice with generated questions
                </small>
              </div>

              <FaArrowRight className="public-preview-arrow" />
            </div>

            <div className="public-preview-feature">
              <span className="public-preview-icon">
                <FaRoute />
              </span>

              <div>
                <strong>Career Roadmap</strong>
                <small>
                  Plan your next learning steps
                </small>
              </div>

              <FaArrowRight className="public-preview-arrow" />
            </div>

            <div className="public-preview-footer">
              <span className="public-status-dot" />
              Your career tools, in one place
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}

      <section
        className="public-section"
        id="platform-features"
      >
        <div className="public-section-heading">
          <span className="public-eyebrow">
            EXPLORE THE PLATFORM
          </span>

          <h2>
            Everything You Need to Grow Your Career
          </h2>

          <p>
            From resume improvement to interview
            preparation, explore practical AI-powered
            tools designed to support your career journey.
          </p>
        </div>

        <div className="public-feature-grid">
          {features.map((feature) => (
            <article
              className="public-feature-card"
              key={feature.title}
            >
              <div className="public-feature-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* AUDIENCE SECTION */}

      <section className="public-section">
        <div className="public-section-heading">
          <span className="public-eyebrow">
            BUILT FOR YOUR JOURNEY
          </span>

          <h2>
            Wherever You Are in Your Career, Start Here
          </h2>

          <p>
            Whether you are preparing for your first
            opportunity or planning your next professional
            move, AetherHire AI can help you take a
            more focused approach.
          </p>
        </div>

        <div className="public-about-grid">

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaGraduationCap />
            </div>

            <h2>Students & Fresh Graduates</h2>

            <p>
              Take your first steps toward a professional
              career with tools that help you understand
              your skills and prepare for opportunities.
            </p>

            <div className="public-list">
              <div>
                <strong>Improve Your Resume</strong>
                <p>
                  Identify strengths and areas for
                  improvement in your resume.
                </p>
              </div>

              <div>
                <strong>Prepare for Interviews</strong>
                <p>
                  Practice technical and HR interview
                  questions.
                </p>
              </div>

              <div>
                <strong>Plan Your Learning</strong>
                <p>
                  Explore skills and learning priorities
                  for your career goals.
                </p>
              </div>
            </div>
          </article>

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaUserTie />
            </div>

            <h2>Working Professionals</h2>

            <p>
              Take a more structured approach to
              professional development, skill improvement,
              and career transitions.
            </p>

            <div className="public-list">
              <div>
                <strong>Evaluate Your Profile</strong>
                <p>
                  Review your resume and professional
                  strengths.
                </p>
              </div>

              <div>
                <strong>Identify Skill Gaps</strong>
                <p>
                  Discover areas where additional learning
                  may help.
                </p>
              </div>

              <div>
                <strong>Plan Your Next Move</strong>
                <p>
                  Explore career development suggestions
                  and interview preparation.
                </p>
              </div>
            </div>
          </article>

        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="public-section">
        <div className="public-section-heading">
          <span className="public-eyebrow">
            HOW IT WORKS
          </span>

          <h2>
            Your Career Development Journey in Four Steps
          </h2>

          <p>
            Get started with a simple process and explore
            the career tools available in one workspace.
          </p>
        </div>

        <div className="public-about-grid">

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaArrowRight />
            </div>

            <h2>01. Create Your Account</h2>

            <p>
              Sign up and access your personal
              AetherHire AI career workspace.
            </p>
          </article>

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaFileAlt />
            </div>

            <h2>02. Upload Your Resume</h2>

            <p>
              Provide your resume to receive
              AI-powered analysis and career insights.
            </p>
          </article>

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaBrain />
            </div>

            <h2>03. Explore AI Tools</h2>

            <p>
              Use resume analysis, interview preparation,
              career assistance, and roadmap generation.
            </p>
          </article>

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaRoute />
            </div>

            <h2>04. Take Your Next Step</h2>

            <p>
              Follow your recommendations and continue
              improving your professional profile.
            </p>
          </article>

        </div>
      </section>

      {/* WHY AETHERHIRE */}

      <section className="public-section">
        <div className="public-section-heading">
          <span className="public-eyebrow">
            WHY AETHERHIRE AI
          </span>

          <h2>
            Smarter Career Preparation Starts with Better Insights
          </h2>

          <p>
            Bring important parts of your career
            development journey together in one
            accessible platform.
          </p>
        </div>

        <div className="public-about-grid">

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaLightbulb />
            </div>

            <h2>Practical AI Insights</h2>

            <p>
              Explore AI-generated suggestions to help
              you understand your resume, skills, and
              career development opportunities.
            </p>
          </article>

          <article className="public-content-card">
            <div className="public-feature-icon">
              <FaRoute />
            </div>

            <h2>Structured Career Planning</h2>

            <p>
              Organize your learning priorities and
              explore practical steps toward your
              professional goals.
            </p>
          </article>

        </div>
      </section>

      {/* FINAL CTA */}

      <section className="public-cta">
        <div>
          <span className="public-eyebrow">
            YOUR NEXT CAREER MOVE
          </span>

          <h2>
            Ready to Move Your Career Forward?
          </h2>

          <p>
            Explore your potential, strengthen your
            skills, and prepare for your next opportunity
            with AetherHire AI.
          </p>
        </div>

        <Link
          to="/register"
          className="public-button"
        >
          Create an Account <FaArrowRight />
        </Link>
      </section>

    </div>
  );
}

// ======================================
// ABOUT PAGE
// ======================================

export function About() {
  return (
    <div className="public-container public-inner-page">
      <section className="public-page-heading">
        <span className="public-eyebrow">
          ABOUT AETHERHIRE AI
        </span>

        <h1>
          Career preparation, brought into one workspace.
        </h1>

        <p>
          AetherHire AI is an AI-powered career platform
          designed to support resume improvement,
          interview preparation, and career planning.
        </p>
      </section>

      <section className="public-about-grid">
        <article className="public-content-card">
          <div className="public-feature-icon">
            <FaBullseye />
          </div>

          <h2>Our purpose</h2>

          <p>
            Preparing for a job can involve many separate
            tasks: reviewing a resume, identifying skill
            gaps, practicing interview questions, and
            planning what to learn next. AetherHire AI
            brings these activities together in one
            organized application.
          </p>
        </article>

        <article className="public-content-card">
          <div className="public-feature-icon">
            <FaBrain />
          </div>

          <h2>How AI helps</h2>

          <p>
            The platform uses AI services to generate
            resume feedback, respond to career-related
            questions, create interview questions, and
            assist with career roadmaps. Results are
            intended to support your decisionsâ€”not replace
            your own judgment.
          </p>
        </article>
      </section>

      <section className="public-section public-about-details">
        <div className="public-section-heading">
          <span className="public-eyebrow">THE WORKSPACE</span>
          <h2>What you can explore</h2>
        </div>

        <div className="public-list">
          <div>
            <strong>Resume Analyzer</strong>
            <p>
              Review resume content, skills, strengths,
              potential skill gaps, and improvement ideas.
            </p>
          </div>

          <div>
            <strong>AI Career Assistant</strong>
            <p>
              Ask career questions and get AI-generated
              guidance.
            </p>
          </div>

          <div>
            <strong>Interview Agent</strong>
            <p>
              Generate interview questions to support
              technical and HR preparation.
            </p>
          </div>

          <div>
            <strong>Career Roadmap</strong>
            <p>
              Explore AI-generated learning and career
              planning suggestions.
            </p>
          </div>
        </div>
      </section>

      <section className="public-cta">
        <div>
          <span className="public-eyebrow">GET STARTED</span>
          <h2>Explore your career workspace.</h2>
          <p>
            Create an account to access the tools available
            in AetherHire AI.
          </p>
        </div>

        <Link
          to="/register"
          className="public-button"
        >
          Get Started <FaArrowRight />
        </Link>
      </section>
    </div>
  );
}

// ======================================
// CONTACT PAGE
// ======================================

export function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    request_type: "",
    subject: "",
    message: "",
  });

  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFeedback("");
    setFeedbackType("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setFeedback("");
    setFeedbackType("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/contact/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            request_type: form.request_type,
            subject: form.subject.trim(),
            message: form.message.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail = data.detail;

        const errorMessage =
          typeof detail === "string"
            ? detail
            : Array.isArray(detail)
              ? detail.map((item) => item.msg).join(", ")
              : "Unable to submit your request. Please try again.";

        throw new Error(errorMessage);
      }

      setFeedback(
        "Your contact request has been submitted successfully. Thank you for contacting AetherHire AI!"
      );
      setFeedbackType("success");

      setForm({
        name: "",
        email: "",
        request_type: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      setFeedback(
        error.message ||
          "Something went wrong. Please try again later."
      );
      setFeedbackType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="public-container public-inner-page">
      <section className="public-page-heading">
        <span className="public-eyebrow">CONTACT</span>
        <h1>Let's get in touch.</h1>
        <p>
          Have a question, feedback, or a suggestion about
          AetherHire AI? Use the form below to send us a message.
        </p>
      </section>

      <section className="public-contact-layout">
        <div className="public-contact-info">
          <div className="public-feature-icon">
            <FaEnvelope />
          </div>

          <h2>Contact the AetherHire AI team</h2>

          <p>
            Share feedback about the platform, report an
            issue, or ask a question about its features.
          </p>

          <div className="public-contact-note">
            <strong>Before submitting</strong>
            <p>
              Please do not include passwords, API keys,
              or sensitive personal information in your
              message.
            </p>
          </div>
        </div>

        <form
          className="public-contact-form"
          onSubmit={handleSubmit}
        >
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            maxLength={100}
            required
          />

          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            maxLength={255}
            required
          />

          <label htmlFor="contact-request-type">
            Request Type
          </label>
          <select
            id="contact-request-type"
            name="request_type"
            value={form.request_type}
            onChange={handleChange}
            required
          >
            <option value="">Select request type</option>
            <option value="General Inquiry">General Inquiry</option>
            <option value="Feedback">Feedback</option>
            <option value="Bug Report">Bug Report</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="contact-subject">Subject</label>
          <input
            id="contact-subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            placeholder="How can we help?"
            maxLength={200}
            required
          />

          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Write your message..."
            rows={6}
            maxLength={5000}
            required
          />

          <button
            className="public-button public-submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Request"}
            {!isSubmitting && <FaArrowRight />}
          </button>

          {feedback && (
            <p
              className={`public-form-feedback ${feedbackType}`}
              role="status"
              aria-live="polite"
            >
              {feedback}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}

// ======================================
// PRIVACY POLICY
// ======================================

export function Privacy() {
  return (
    <div className="public-container public-inner-page">
      <section className="public-page-heading">
        <span className="public-eyebrow">LEGAL</span>
        <h1>Privacy Policy</h1>
        <p>Last updated: October 2026</p>
      </section>

      <article className="public-legal-content">
        <p>
          This page is a starting draft for AetherHire AI.
          Review and update it to match the application's
          actual data handling, retention practices, and
          third-party provider terms before making the
          service publicly available.
        </p>

        <h2>1. Information you provide</h2>
        <p>
          Depending on the features you use, the application
          may process account details, resume files or text,
          job descriptions, messages submitted to AI
          features, and information you enter into forms.
        </p>

        <h2>2. How information is used</h2>
        <p>
          Information may be used to provide account access,
          analyze resume content, generate AI responses,
          prepare interview questions, create career
          roadmaps, and troubleshoot application issues.
        </p>

        <h2>3. AI processing</h2>
        <p>
          Content submitted to AI features may be sent from
          the backend to an external AI service provider to
          generate results. Avoid submitting information
          that you are not authorized to share. The final
          published policy should identify applicable
          providers and explain relevant processing and
          retention practices.
        </p>

        <h2>4. Storage and retention</h2>
        <p>
          The information stored and the length of time it
          is retained depend on the application's current
          database and backend implementation. These
          practices must be verified and clearly documented
          before launch.
        </p>

        <h2>5. Security</h2>
        <p>
          AetherHire AI should use appropriate safeguards
          for account information and uploaded content.
          No online service can guarantee absolute security.
          Production security controls must be verified
          before the service is launched.
        </p>

        <h2>6. Your choices</h2>
        <p>
          Users should be provided with clear instructions
          for requesting access to, correction of, or
          deletion of their account information, where
          applicable. Add the actual contact process before
          publishing this policy.
        </p>

        <h2>7. Policy updates</h2>
        <p>
          This policy may be revised as the platform and
          its data practices change. The published version
          should clearly state its effective date and how
          users will be informed of material changes.
        </p>
      </article>
    </div>
  );
}

// ======================================
// TERMS OF SERVICE
// ======================================

export function Terms() {
  return (
    <div className="public-container public-inner-page">
      <section className="public-page-heading">
        <span className="public-eyebrow">LEGAL</span>
        <h1>Terms of Service</h1>
        <p>Last updated: October 2026</p>
      </section>

      <article className="public-legal-content">
        <p>
          This page is a starting draft. Review it for your
          intended business, applicable laws, and actual
          product functionality before publishing it as a
          binding agreement.
        </p>

        <h2>1. Using the platform</h2>
        <p>
          AetherHire AI provides tools to support resume
          review, interview preparation, AI-assisted career
          guidance, and career planning. You agree to use
          the service lawfully and responsibly.
        </p>

        <h2>2. Account responsibility</h2>
        <p>
          You are responsible for maintaining the
          confidentiality of your login credentials and
          for activity performed through your account.
          Notify the service owner if you believe your
          account has been accessed without permission.
        </p>

        <h2>3. Uploaded content</h2>
        <p>
          Only upload resumes, job descriptions, and other
          materials that you are permitted to provide.
          Do not upload another person's information
          without an appropriate lawful basis.
        </p>

        <h2>4. AI-generated information</h2>
        <p>
          AI-generated resume scores, skills suggestions,
          interview questions, and career guidance may be
          incomplete or inaccurate. They are informational
          tools, not guarantees of ATS results, interviews,
          employment, salary, or career outcomes. Review
          outputs carefully before relying on them.
        </p>

        <h2>5. Availability and changes</h2>
        <p>
          Features may change as the platform evolves.
          Availability can be affected by maintenance,
          external AI providers, or technical issues.
        </p>

        <h2>6. Acceptable use</h2>
        <p>
          Do not attempt to compromise the service, access
          other users' information, disrupt availability,
          or use the platform for unlawful purposes.
        </p>

        <h2>7. Contact and updates</h2>
        <p>
          Add your verified contact details and the process
          for handling questions, complaints, account
          termination, and future term updates before
          making these terms public.
        </p>
      </article>
    </div>
  );
}

// ======================================
// 404 PAGE
// ======================================

export function NotFound() {
  return (
    <div className="public-container public-not-found">
      <span className="public-eyebrow">
        404 â€” PAGE NOT FOUND
      </span>

      <h1>This page doesn't exist.</h1>

      <p>
        The page may have moved, or the address may be
        incorrect.
      </p>

      <Link to="/" className="public-button">
        Return Home <FaArrowRight />
      </Link>
    </div>
  );
}
