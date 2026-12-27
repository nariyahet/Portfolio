import { useRef } from "react";
import { Link } from "../../context/RouterContext";
import {
  ABOUT_PORTFOLIO_DATA,
  EXECUTIVE_CONTACT_DATA,
  EXPERIENCE_PILLARS,
  SERVICES_PORTFOLIO_DATA,
  SKILL_GROUPS,
} from "../../office/config/officePortfolioData";
import { useDialogFocus } from "../../hooks/useDialogFocus";

function OfficeInfoModal({ panelId, onClose }) {
  const modalRef = useRef(null);
  useDialogFocus(Boolean(panelId), modalRef);

  if (!panelId) return null;

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      className="office-interaction-card office-info-modal office-hud-input-guard"
      role="dialog"
      aria-modal="true"
      aria-label={`${panelId} portfolio details`}
    >
      {panelId === "about" && (
        <>
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">
                {ABOUT_PORTFOLIO_DATA.eyebrow}
              </span>
              <h2>{ABOUT_PORTFOLIO_DATA.title}</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={onClose}
              aria-label="Close About panel"
            >
              ×
            </button>
          </div>

          <p className="office-interaction-copy">
            {ABOUT_PORTFOLIO_DATA.summary}
          </p>

          <div className="office-info-paragraphs">
            {ABOUT_PORTFOLIO_DATA.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>

          <div className="office-info-grid">
            {ABOUT_PORTFOLIO_DATA.highlights.map((item) => (
              <div className="office-info-kv" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>

          <div className="office-project-techs">
            {ABOUT_PORTFOLIO_DATA.stack.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>

          <div className="office-project-links">
            <Link to="/about" className="office-btn office-btn-primary">
              Open About Page →
            </Link>
          </div>
        </>
      )}

      {panelId === "skills" && (
        <>
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">
                TECHNICAL SKILLS
              </span>
              <h2>Technologies I Build With</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={onClose}
              aria-label="Close Skills panel"
            >
              ×
            </button>
          </div>

          <p className="office-interaction-copy">
            Core frontend, backend, database, workflow, and design tools used
            across portfolio applications.
          </p>

          <div className="office-skill-groups">
            {SKILL_GROUPS.map((group) => (
              <div className="office-skill-group" key={group.title}>
                <h3>{group.title}</h3>
                <div className="office-skill-badges">
                  {group.items.map((skill) => (
                    <span className="office-skill-chip" key={skill.name}>
                      {skill.name}
                      <small>{skill.level}</small>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="office-project-links">
            <Link to="/skills" className="office-btn office-btn-primary">
              Open Skills Page →
            </Link>
          </div>
        </>
      )}

      {panelId === "services-experience" && (
        <>
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">
                CAPABILITIES & JOURNEY
              </span>
              <h2>Services & Experience</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={onClose}
              aria-label="Close Services and Experience panel"
            >
              ×
            </button>
          </div>

          <div className="office-modal-section">
            <h3>Services</h3>
            <div className="office-mini-list">
              {SERVICES_PORTFOLIO_DATA.map((service) => (
                <div className="office-mini-card" key={service.id}>
                  <strong>
                    {service.icon} {service.title}
                  </strong>
                  <p>{service.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="office-modal-section">
            <h3>Development Experience</h3>
            <div className="office-mini-list">
              {EXPERIENCE_PILLARS.map((pillar) => (
                <div className="office-mini-card" key={pillar.id}>
                  <strong>{pillar.title}</strong>
                  <p>{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="office-project-links">
            <Link to="/services" className="office-btn office-btn-primary">
              Open Services →
            </Link>
            <Link to="/experience" className="office-btn office-btn-secondary">
              Open Experience →
            </Link>
          </div>
        </>
      )}

      {panelId === "contact" && (
        <>
          <div className="office-interaction-header">
            <div>
              <span className="office-interaction-eyebrow">
                {EXECUTIVE_CONTACT_DATA.eyebrow}
              </span>
              <h2>{EXECUTIVE_CONTACT_DATA.title}</h2>
            </div>
            <button
              type="button"
              className="office-interaction-close"
              onClick={onClose}
              aria-label="Close Contact panel"
            >
              ×
            </button>
          </div>

          <p className="office-interaction-copy">
            {EXECUTIVE_CONTACT_DATA.welcome}
          </p>

          <div className="office-contact-list">
            <a
              href={`mailto:${EXECUTIVE_CONTACT_DATA.email}`}
              className="office-reception-opt"
            >
              ✉ Email: {EXECUTIVE_CONTACT_DATA.email}
            </a>
            <a
              href={EXECUTIVE_CONTACT_DATA.github}
              target="_blank"
              rel="noopener noreferrer"
              className="office-reception-opt"
            >
              GitHub: github.com/nariyahet ↗
            </a>
            <a
              href={EXECUTIVE_CONTACT_DATA.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="office-reception-opt"
            >
              LinkedIn: Het Nariya ↗
            </a>
          </div>

          <p className="office-availability-note">
            ● {EXECUTIVE_CONTACT_DATA.availability}
          </p>

          <div className="office-project-links">
            <Link to="/contact" className="office-btn office-btn-primary">
              Open Contact Form →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default OfficeInfoModal;
