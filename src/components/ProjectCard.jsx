import { Link } from "../context/RouterContext";

function ProjectPreviewFallback({ project }) {
  return (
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

        <span className="preview-label">{project.technologies[0]}</span>

        <strong>{project.title}</strong>

        <div className="preview-lines">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project, index }) {
  const detailsPath = `/projects/${project.slug}`;
  const displayNumber = String(index + 1).padStart(2, "0");

  return (
    <article className="project-card">
      <Link
        to={detailsPath}
        className="project-image project-image-link"
        aria-label={`View details for ${project.title}`}
      >
        {project.image ? (
          <img
            src={project.image}
            alt={`${project.title} application screenshot`}
            loading="lazy"
          />
        ) : (
          <ProjectPreviewFallback project={project} />
        )}

        <div className="project-number">{displayNumber}</div>
      </Link>

      <div className="project-content">
        <h2>
          <Link to={detailsPath} className="project-title-link">
            {project.title}
          </Link>
        </h2>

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
          <Link to={detailsPath} className="project-btn primary">
            View Details
            <span>→</span>
          </Link>

          {project.liveDemo && (
            <a
              href={project.liveDemo}
              target="_blank"
              rel="noopener noreferrer"
              className="project-btn secondary"
            >
              Live Demo
              <span>↗</span>
            </a>
          )}

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="project-btn secondary"
            >
              GitHub
              <span>↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export { ProjectPreviewFallback };
export default ProjectCard;
