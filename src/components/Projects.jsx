import projects from "../data/projects";
import "../styles/projects.css";

function Projects() {
  return (
    <section className="projects-section" id="projects">
      <div className="projects-container">
        <div className="projects-heading">
          <span className="section-label">MY WORK</span>

          <h1>Featured Projects</h1>

          <p>
            A selection of projects I have designed and developed using modern
            web technologies.
          </p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-image">
                <div className="project-preview">
                  <div className="preview-topbar">
                    <span className="preview-dot red" />
                    <span className="preview-dot yellow" />
                    <span className="preview-dot green" />

                    <div className="preview-address">
                      {project.title.toLowerCase().replace(/\s+/g, "-")}
                    </div>
                  </div>

                  <div className="preview-content">
                    <div className="preview-glow" />

                    <span className="preview-label">
                      {project.technologies[0]}
                    </span>

                    <strong>{project.title}</strong>

                    <div className="preview-lines">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>

                <div className="project-number">
                  {String(project.id).padStart(2, "0")}
                </div>
              </div>

              <div className="project-content">
                <h2>{project.title}</h2>

                <p>{project.description}</p>

                <div className="project-tech">
                  {project.technologies.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>

                {project.demoEmail && project.demoPassword && (
                  <div className="demo-credentials">
                    <div className="demo-credential">
                      <span>Demo Email</span>
                      <strong>{project.demoEmail}</strong>
                    </div>

                    <div className="demo-credential">
                      <span>Demo Password</span>
                      <strong>{project.demoPassword}</strong>
                    </div>
                  </div>
                )}

                <div className="project-actions">
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-btn primary"
                  >
                    Live Demo
                    <span>↗</span>
                  </a>

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-btn secondary"
                  >
                    GitHub
                    <span>↗</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;