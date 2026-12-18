function ProjectTechnology({ project }) {
  const items =
    project.techDetails && project.techDetails.length > 0
      ? project.techDetails
      : project.technologies.map((name) => ({ name, role: "Project technology" }));

  return (
    <div className="case-study-tech-grid">
      {items.map((tech) => (
        <div className="case-study-tech-card" key={tech.name}>
          <strong>{tech.name}</strong>
          <span>{tech.role}</span>
        </div>
      ))}
    </div>
  );
}

export default ProjectTechnology;
