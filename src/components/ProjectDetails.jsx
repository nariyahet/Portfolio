import { Link } from "../context/RouterContext";
import projects from "../data/projects";
import ProjectGallery from "./ProjectGallery";
import ProjectTechnology from "./ProjectTechnology";
import "../styles/projects.css";

function ProjectDetails({ project }) {
  const currentIndex = projects.findIndex((item) => item.slug === project.slug);
  const prevProject =
    currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < projects.length - 1
      ? projects[currentIndex + 1]
      : null;

  return (
    <section className="case-study-section">
      <div className="case-study-container">
        <div className="case-study-breadcrumb">
          <Link to="/projects" className="case-study-back-link">
            ← Back to Projects
          </Link>
        </div>

        <div className="case-study-hero">
          <span className="section-label">{project.type}</span>
          <h1>{project.title}</h1>
          <p className="case-study-lead">{project.description}</p>

          <div className="case-study-hero-meta">
            <div className="case-study-meta-pill">
              <span>Project Type</span>
              <strong>{project.type}</strong>
            </div>
            <div className="case-study-meta-pill">
              <span>Primary Stack</span>
              <strong>{project.technologies.join(" • ")}</strong>
            </div>
          </div>

          {project.demoEmail && project.demoPassword && (
            <div className="demo-credentials case-study-demo-box">
              <div>
                <span>Demo Email</span>
                <strong>{project.demoEmail}</strong>
              </div>
              <div>
                <span>Demo Password</span>
                <strong>{project.demoPassword}</strong>
              </div>
            </div>
          )}
        </div>

        <div className="case-study-sections">
          <article className="case-study-card">
            <span className="case-study-step">01</span>
            <h2>Project Overview</h2>
            <p>{project.overview}</p>
            <div className="case-study-overview-grid">
              <div className="case-study-overview-item">
                <span>Project Name</span>
                <strong>{project.title}</strong>
              </div>
              <div className="case-study-overview-item">
                <span>Project Type</span>
                <strong>{project.type}</strong>
              </div>
              <div className="case-study-overview-item full">
                <span>Project Purpose</span>
                <strong>{project.purpose}</strong>
              </div>
            </div>
          </article>

          <article className="case-study-card">
            <span className="case-study-step">02</span>
            <h2>Problem Statement</h2>
            <p>{project.problemStatement}</p>
          </article>

          <article className="case-study-card">
            <span className="case-study-step">03</span>
            <h2>Technologies Used</h2>
            <ProjectTechnology project={project} />
          </article>

          <article className="case-study-card">
            <span className="case-study-step">04</span>
            <h2>Key Features</h2>
            <ul className="case-study-feature-list">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>

          <article className="case-study-card">
            <span className="case-study-step">05</span>
            <h2>Challenges &amp; Solutions</h2>
            <div className="case-study-challenges">
              {project.challenges.map((item) => (
                <div className="case-study-challenge-item" key={item.challenge}>
                  <h3>{item.challenge}</h3>
                  <p>{item.solution}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="case-study-card">
            <span className="case-study-step">06</span>
            <h2>Project Screenshots</h2>
            <ProjectGallery project={project} />
          </article>

          <div className="case-study-cta-grid">
            <article className="case-study-card case-study-cta-card">
              <span className="case-study-step">07</span>
              <h2>Live Demo</h2>
              <p>
                Explore the deployed {project.title} application directly in your
                browser.
              </p>
              {project.liveDemo ? (
                <a
                  href={project.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-btn primary case-study-action-btn"
                >
                  Live Demo ↗
                </a>
              ) : (
                <span className="case-study-unavailable">
                  Live Demo unavailable
                </span>
              )}
            </article>

            <article className="case-study-card case-study-cta-card">
              <span className="case-study-step">08</span>
              <h2>GitHub Repository</h2>
              <p>
                Inspect the source code, commit history, and implementation
                structure on GitHub.
              </p>
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-btn secondary case-study-action-btn"
                >
                  View GitHub Repository ↗
                </a>
              ) : (
                <span className="case-study-unavailable">
                  GitHub repository unavailable
                </span>
              )}
            </article>
          </div>
        </div>

        <nav
          className="case-study-pager"
          aria-label="Project case study navigation"
        >
          {prevProject ? (
            <Link
              to={`/projects/${prevProject.slug}`}
              className="case-study-pager-link"
            >
              <span>← Previous Project</span>
              <strong>{prevProject.title}</strong>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              to={`/projects/${nextProject.slug}`}
              className="case-study-pager-link next"
            >
              <span>Next Project →</span>
              <strong>{nextProject.title}</strong>
            </Link>
          )}
        </nav>
      </div>
    </section>
  );
}

export default ProjectDetails;
