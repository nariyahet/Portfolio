import projects from "../data/projects";
import ProjectCard from "../components/ProjectCard";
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
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;
