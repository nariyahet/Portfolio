import { lazy, Suspense } from "react";

import { RouterProvider, useRouter } from "./context/RouterContext";
import PageSEO from "./components/PageSEO";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import SkillsPage from "./pages/SkillsPage";
import ProjectsPage from "./pages/ProjectsPage";
import ServicesPage from "./pages/ServicesPage";
import ExperiencePage from "./pages/ExperiencePage";
import ContactPage from "./pages/ContactPage";
import ProjectDetailsPage from "./pages/ProjectDetailsPage";
import NotFoundPage from "./pages/NotFoundPage";
import { getProjectBySlug } from "./data/projects";

const ThreeBackground = lazy(() => import("./components/ThreeBackground"));

const PAGE_MAP = {
  "/": HomePage,
  "/about": AboutPage,
  "/skills": SkillsPage,
  "/projects": ProjectsPage,
  "/services": ServicesPage,
  "/experience": ExperiencePage,
  "/contact": ContactPage,
};

function AppRoutes() {
  const { currentPath } = useRouter();
  const ActivePage = PAGE_MAP[currentPath];

  if (ActivePage) {
    return <ActivePage />;
  }

  if (currentPath.startsWith("/projects/")) {
    const slug = currentPath.slice("/projects/".length);
    if (!slug.includes("/") && getProjectBySlug(slug)) {
      return <ProjectDetailsPage slug={slug} />;
    }
  }

  return <NotFoundPage />;
}

function App() {
  return (
    <RouterProvider>
      <PageSEO />

      <Suspense fallback={null}>
        <ThreeBackground />
      </Suspense>

      <div className="content">
        <Navbar />

        <main className="page-main">
          <AppRoutes />
        </main>

        <Footer />
      </div>

      <div className="cinematic-progress" />
      <div className="cinematic-cursor">
        <div className="cinematic-cursor-core" />
      </div>
    </RouterProvider>
  );
}

export default App;
