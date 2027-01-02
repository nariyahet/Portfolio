import { useEffect, useState } from "react";
import { Link } from "../../context/RouterContext";
import projects from "../../data/projects";
import {
  ABOUT_PORTFOLIO_DATA,
  EXECUTIVE_CONTACT_DATA,
  EXPERIENCE_PILLARS,
  SERVICES_PORTFOLIO_DATA,
} from "../../office/config/officePortfolioData";

const ENQUIRY_PROJECT_TYPES = [
  "Full Stack Web Application",
  "Frontend Web Interface",
  "Backend & REST API",
  "SaaS / Business Platform",
  "Database & Admin System",
  "UI/UX & Graphic Design",
];

function BossMeetingDialog({
  floor5Arrival,
  onSetMeetingView,
  onCycleProject,
  onDismiss,
  onExitMeeting,
  onOpenZone,
  onOpenPanel,
}) {
  const view = floor5Arrival?.bossMeetingView || "menu";
  const enquiryMode = floor5Arrival?.bossEnquiryMode || "project";
  const projectIndex = Math.max(
    0,
    Math.min(projects.length - 1, floor5Arrival?.bossProjectIndex || 0),
  );
  const activeProject = projects[projectIndex] || projects[0];
  const heroScreenshot =
    activeProject?.screenshots?.[0]?.src || activeProject?.image || null;

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectType, setProjectType] = useState(ENQUIRY_PROJECT_TYPES[0]);
  const [projectSummary, setProjectSummary] = useState("");
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryResult, setEnquiryResult] = useState(null); // { state: "validation"|"sent"|"demo", text }

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDismiss?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onDismiss]);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    const name = clientName.trim();
    const email = clientEmail.trim();
    const summary = projectSummary.trim();

    if (!name || !email || !summary) {
      setEnquiryResult({
        state: "validation",
        text: "Please enter your name, business email, and a short project description.",
      });
      return;
    }

    const isLocalHost =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        import.meta.env.DEV);

    if (isLocalHost) {
      setEnquiryResult({
        state: "demo",
        text: "Interactive preview notice: live submission requires the deployed /api/contact backend (not active on local preview). Use the Contact page or email directly below to send your enquiry.",
      });
      return;
    }

    try {
      setEnquirySubmitting(true);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message: `[Boss Office ${enquiryMode === "idea" ? "Business Idea" : "Project Enquiry"} — ${projectType}]\n\n${summary}`,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await res.json() : null;
      if (res.ok && data?.success) {
        setEnquiryResult({
          state: "sent",
          text: "Your enquiry was sent to Het Nariya via /api/contact.",
        });
        setClientName("");
        setClientEmail("");
        setProjectSummary("");
      } else {
        setEnquiryResult({
          state: "demo",
          text:
            data?.message ||
            "Live email endpoint unavailable right now. Please continue via the Contact page or direct email below.",
        });
      }
    } catch {
      setEnquiryResult({
        state: "demo",
        text: "Unable to reach /api/contact right now. Please open the Contact page or email Het directly below.",
      });
    } finally {
      setEnquirySubmitting(false);
    }
  };

  const mailtoSubject = encodeURIComponent(
    `${enquiryMode === "idea" ? "Business Idea" : "Project Discussion"} — ${projectType}`,
  );
  const mailtoBody = encodeURIComponent(
    `Hi Het,\n\nName: ${clientName || "(Your Name)"}\nEmail: ${clientEmail || "(Your Email)"}\nProject Type: ${projectType}\n\nSummary:\n${projectSummary || ""}`,
  );

  return (
    <aside
      className="lux-boss-dialog lux-meeting-card hq-hud-input-guard"
      role="dialog"
      aria-label="CEO Office Business Meeting"
    >
      <div className="lux-speech-head">
        <span className="lux-speech-eyebrow">
          BOSS OFFICE · HET NARIYA (CEO & FULL STACK DEVELOPER)
        </span>
        <button
          type="button"
          className="lux-speech-close"
          onClick={() => onDismiss?.()}
          aria-label="Close boss meeting"
        >
          ×
        </button>
      </div>

      {view === "menu" && (
        <div className="lux-meeting-body">
          <h2 className="lux-boss-title">
            Welcome! It&apos;s great to have you here.
          </h2>
          <p className="lux-speech-copy">
            Thanks for meeting in my executive office. Choose a conversation topic
            below to explore our work, services, or your project idea.
          </p>

          <div className="lux-meeting-options" role="menu" aria-label="Meeting conversation topics">
            <button
              type="button"
              role="menuitem"
              className="lux-meeting-option"
              onClick={() => onSetMeetingView?.("company")}
            >
              <span>1. Tell me about your company</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lux-meeting-option"
              onClick={() => onSetMeetingView?.("services")}
            >
              <span>2. What services do you provide?</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lux-meeting-option"
              onClick={() => onSetMeetingView?.("projects")}
            >
              <span>3. Can I see your projects?</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lux-meeting-option"
              onClick={() => onSetMeetingView?.("enquiry", { enquiryMode: "idea" })}
            >
              <span>4. I have a business idea</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lux-meeting-option"
              onClick={() => onSetMeetingView?.("enquiry", { enquiryMode: "project" })}
            >
              <span>5. I want to discuss a project</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="lux-meeting-footer-bar">
            <button
              type="button"
              className="lux-speech-opt"
              onClick={() => onSetMeetingView?.("complete")}
            >
              Wrap Up Meeting ↗
            </button>
            <button
              type="button"
              className="lux-speech-skip"
              onClick={() => onExitMeeting?.()}
            >
              Exit Meeting (Stand &amp; Leave)
            </button>
          </div>
        </div>
      )}

      {view === "company" && (
        <div className="lux-meeting-body">
          <div className="lux-meeting-subhead">
            <button
              type="button"
              className="lux-back-btn"
              onClick={() => onSetMeetingView?.("menu")}
            >
              ← Topics
            </button>
            <span className="lux-step-tag">COMPANY &amp; EXPERTISE</span>
          </div>

          <h2 className="lux-boss-title">{ABOUT_PORTFOLIO_DATA.title}</h2>
          <p className="lux-speech-copy">{ABOUT_PORTFOLIO_DATA.summary}</p>

          <div className="lux-meeting-scroll">
            {ABOUT_PORTFOLIO_DATA.paragraphs.map((p, idx) => (
              <p className="lux-detail-para" key={idx}>
                {p}
              </p>
            ))}

            <div className="lux-kv-grid">
              {ABOUT_PORTFOLIO_DATA.highlights.map((h) => (
                <div className="lux-kv-item" key={h.label}>
                  <span>{h.label}</span>
                  <strong>{h.value}</strong>
                </div>
              ))}
            </div>

            <div className="lux-pill-wrap">
              {ABOUT_PORTFOLIO_DATA.stack.map((tech) => (
                <span className="lux-mini-pill" key={tech}>
                  {tech}
                </span>
              ))}
            </div>

            <div className="lux-pillar-list">
              {EXPERIENCE_PILLARS.map((pillar) => (
                <div className="lux-pillar-card" key={pillar.id}>
                  <strong>{pillar.title}</strong>
                  <p>{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lux-meeting-actions-row">
            <button
              type="button"
              className="lux-speech-cta"
              onClick={() => onSetMeetingView?.("services")}
            >
              Next: View Services →
            </button>
            <Link to="/about" className="lux-speech-opt lux-link-btn">
              Open About Page ↗
            </Link>
            <button
              type="button"
              className="lux-speech-skip"
              onClick={() => onSetMeetingView?.("complete")}
            >
              Complete Meeting
            </button>
          </div>
        </div>
      )}

      {view === "services" && (
        <div className="lux-meeting-body">
          <div className="lux-meeting-subhead">
            <button
              type="button"
              className="lux-back-btn"
              onClick={() => onSetMeetingView?.("menu")}
            >
              ← Topics
            </button>
            <span className="lux-step-tag">SERVICES PROVIDED</span>
          </div>

          <h2 className="lux-boss-title">Software Development Services</h2>
          <p className="lux-speech-copy">
            Full-lifecycle web &amp; application capabilities built with clean architecture:
          </p>

          <div className="lux-meeting-scroll">
            <div className="lux-services-grid">
              {SERVICES_PORTFOLIO_DATA.map((service) => (
                <div className="lux-service-card" key={service.id}>
                  <div className="lux-service-title">
                    <span>{service.icon}</span>
                    <strong>{service.title}</strong>
                  </div>
                  <p>{service.description}</p>
                  <div className="lux-pill-wrap">
                    {service.technologies.map((tech) => (
                      <span className="lux-mini-pill" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lux-meeting-actions-row">
            <button
              type="button"
              className="lux-speech-cta"
              onClick={() => onSetMeetingView?.("projects")}
            >
              Next: View Projects →
            </button>
            <Link to="/services" className="lux-speech-opt lux-link-btn">
              Open Services Page ↗
            </Link>
            <button
              type="button"
              className="lux-speech-skip"
              onClick={() => onSetMeetingView?.("enquiry", { enquiryMode: "project" })}
            >
              Discuss a Project →
            </button>
          </div>
        </div>
      )}

      {view === "projects" && activeProject && (
        <div className="lux-meeting-body">
          <div className="lux-meeting-subhead">
            <button
              type="button"
              className="lux-back-btn"
              onClick={() => onSetMeetingView?.("menu")}
            >
              ← Topics
            </button>
            <div className="lux-proj-nav">
              <button
                type="button"
                className="lux-proj-step"
                onClick={() => onCycleProject?.(-1)}
                aria-label="Previous project"
              >
                ◀
              </button>
              <span className="lux-step-tag">
                {projectIndex + 1} / {projects.length}
              </span>
              <button
                type="button"
                className="lux-proj-step"
                onClick={() => onCycleProject?.(1)}
                aria-label="Next project"
              >
                ▶
              </button>
            </div>
          </div>

          <div className="lux-proj-tabs" role="tablist" aria-label="Portfolio projects">
            {projects.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={idx === projectIndex}
                className={`lux-proj-tab ${idx === projectIndex ? "is-active" : ""}`}
                onClick={() => onSetMeetingView?.("projects", { projectIndex: idx })}
              >
                {p.title}
              </button>
            ))}
          </div>

          <div className="lux-meeting-scroll">
            <div className="lux-proj-head-meta">
              <span className="lux-proj-type">{activeProject.type}</span>
              <h2 className="lux-boss-title">{activeProject.title}</h2>
            </div>

            {heroScreenshot && (
              <div className="lux-proj-preview">
                <img
                  src={heroScreenshot}
                  alt={
                    activeProject.screenshots?.[0]?.alt ||
                    `${activeProject.title} screenshot`
                  }
                />
              </div>
            )}

            <p className="lux-detail-para">
              {activeProject.overview || activeProject.description}
            </p>

            <div className="lux-pill-wrap">
              {(activeProject.technologies || []).map((tech) => (
                <span className="lux-mini-pill" key={tech}>
                  {tech}
                </span>
              ))}
            </div>

            {Array.isArray(activeProject.features) && activeProject.features.length > 0 && (
              <ul className="lux-feature-list">
                {activeProject.features.slice(0, 6).map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            )}

            {activeProject.demoEmail && activeProject.demoPassword && (
              <div className="lux-demo-creds" aria-label="Live demo login credentials">
                <span className="lux-demo-creds-label">DEMO LOGIN</span>
                <code>{activeProject.demoEmail}</code>
                <span aria-hidden="true">·</span>
                <code>{activeProject.demoPassword}</code>
              </div>
            )}

            <div className="lux-proj-links">
              {activeProject.liveDemo && (
                <a
                  href={activeProject.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lux-speech-cta lux-link-btn"
                >
                  Live Demo ↗
                </a>
              )}
              {activeProject.github && (
                <a
                  href={activeProject.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lux-speech-opt lux-link-btn"
                >
                  GitHub ↗
                </a>
              )}
              <Link
                to={`/projects/${activeProject.slug}`}
                className="lux-speech-opt lux-link-btn"
              >
                Full Case Study ↗
              </Link>
              <button
                type="button"
                className="lux-speech-opt"
                onClick={() => {
                  onDismiss?.();
                  onOpenZone?.("projects", { projectSlug: activeProject.slug });
                }}
              >
                Walk to 3D Boardroom ↗
              </button>
            </div>
          </div>

          <div className="lux-meeting-actions-row">
            <button
              type="button"
              className="lux-speech-opt"
              onClick={() => onSetMeetingView?.("enquiry", { enquiryMode: "project" })}
            >
              Discuss a Project →
            </button>
            <button
              type="button"
              className="lux-speech-skip"
              onClick={() => onSetMeetingView?.("complete")}
            >
              Complete Meeting →
            </button>
          </div>
        </div>
      )}

      {view === "enquiry" && (
        <div className="lux-meeting-body">
          <div className="lux-meeting-subhead">
            <button
              type="button"
              className="lux-back-btn"
              onClick={() => onSetMeetingView?.("menu")}
            >
              ← Topics
            </button>
            <span className="lux-step-tag">
              {enquiryMode === "idea" ? "BUSINESS IDEA" : "PROJECT ENQUIRY"}
            </span>
          </div>

          <h2 className="lux-boss-title">
            {enquiryMode === "idea"
              ? "Share Your Business Idea"
              : "Let's Discuss Your Project"}
          </h2>
          <p className="lux-speech-copy">
            Share key requirements below and connect directly with Het Nariya.
          </p>

          <form className="lux-boss-form" onSubmit={handleEnquirySubmit}>
            <div className="lux-field-grid">
              <label className="lux-field" htmlFor="boss-enquiry-name">
                <span>Client Name</span>
                <input
                  id="boss-enquiry-name"
                  name="clientName"
                  type="text"
                  autoComplete="name"
                  className="lux-field-input"
                  placeholder="Your name"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    setEnquiryResult(null);
                  }}
                />
              </label>
              <label className="lux-field" htmlFor="boss-enquiry-email">
                <span>Business Email</span>
                <input
                  id="boss-enquiry-email"
                  name="clientEmail"
                  type="email"
                  autoComplete="email"
                  className="lux-field-input"
                  placeholder="name@company.com"
                  value={clientEmail}
                  onChange={(e) => {
                    setClientEmail(e.target.value);
                    setEnquiryResult(null);
                  }}
                />
              </label>
            </div>

            <label className="lux-field" htmlFor="boss-enquiry-type">
              <span>Project Type</span>
              <select
                id="boss-enquiry-type"
                name="projectType"
                className="lux-field-input"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
              >
                {ENQUIRY_PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="lux-field" htmlFor="boss-enquiry-summary">
              <span>Short Project Description</span>
              <textarea
                id="boss-enquiry-summary"
                name="projectSummary"
                className="lux-boss-textarea"
                rows={2}
                placeholder="Goals, core features, or timeline..."
                value={projectSummary}
                onChange={(e) => {
                  setProjectSummary(e.target.value);
                  setEnquiryResult(null);
                }}
              />
            </label>

            {enquiryResult && (
              <div
                className={
                  enquiryResult.state === "sent"
                    ? "lux-boss-confirmed"
                    : enquiryResult.state === "validation"
                      ? "lux-enquiry-warn"
                      : "lux-demo-notice"
                }
                role="status"
              >
                <p>{enquiryResult.text}</p>
                {enquiryResult.state === "demo" && (
                  <div className="lux-notice-links">
                    <Link to="/contact" className="lux-speech-cta lux-link-btn">
                      Open Contact Page →
                    </Link>
                    <a
                      href={`mailto:${EXECUTIVE_CONTACT_DATA.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                      className="lux-speech-opt lux-link-btn"
                    >
                      Email Directly ↗
                    </a>
                  </div>
                )}
              </div>
            )}

            <div className="lux-meeting-actions-row">
              <button
                type="submit"
                disabled={enquirySubmitting}
                className="lux-speech-cta"
              >
                {enquirySubmitting ? "Submitting..." : "Submit Enquiry ↗"}
              </button>
              <Link to="/contact" className="lux-speech-opt lux-link-btn">
                Contact Page ↗
              </Link>
              <button
                type="button"
                className="lux-speech-skip"
                onClick={() => onSetMeetingView?.("complete")}
              >
                Wrap Up →
              </button>
            </div>
          </form>
        </div>
      )}

      {view === "complete" && (
        <div className="lux-meeting-body">
          <div className="lux-meeting-subhead">
            <button
              type="button"
              className="lux-back-btn"
              onClick={() => onSetMeetingView?.("menu")}
            >
              ← Topics
            </button>
            <span className="lux-step-tag">MEETING SUMMARY</span>
          </div>

          <h2 className="lux-boss-title">Thank You for Visiting!</h2>
          <p className="lux-speech-copy">
            Feel free to stand up and explore Floor 05, inspect the Conference Boardroom,
            or reach out anytime at {EXECUTIVE_CONTACT_DATA.email}.
          </p>

          <div className="lux-complete-grid">
            <button
              type="button"
              className="lux-speech-cta"
              onClick={() => onExitMeeting?.()}
            >
              Exit Meeting (Stand &amp; Leave) →
            </button>
            <button
              type="button"
              className="lux-speech-opt"
              onClick={() => onDismiss?.()}
            >
              Continue Exploring Here
            </button>
            <button
              type="button"
              className="lux-speech-opt"
              onClick={() => {
                onDismiss?.();
                onOpenZone?.("projects", { projectSlug: activeProject?.slug });
              }}
            >
              View Projects (Boardroom R2) ↗
            </button>
            <button
              type="button"
              className="lux-speech-opt"
              onClick={() => {
                onDismiss?.();
                onOpenPanel?.("services-experience");
              }}
            >
              View Services ↗
            </button>
            <button
              type="button"
              className="lux-speech-opt"
              onClick={() => {
                onDismiss?.();
                onOpenPanel?.("contact");
              }}
            >
              Contact Me (Card) ↗
            </button>
            <Link to="/contact" className="lux-speech-opt lux-link-btn">
              Full Contact Page ↗
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}

export default BossMeetingDialog;
