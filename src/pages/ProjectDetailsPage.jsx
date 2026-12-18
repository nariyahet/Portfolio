import ProjectDetails from "../components/ProjectDetails";
import { getProjectBySlug } from "../data/projects";
import NotFoundPage from "./NotFoundPage";

function ProjectDetailsPage({ slug }) {
  const project = getProjectBySlug(slug);

  if (!project) {
    return <NotFoundPage />;
  }

  return (
    <div className="subpage-shell">
      <ProjectDetails project={project} />
    </div>
  );
}

export default ProjectDetailsPage;
