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
import { loadHQPlayerState } from "./shared/utils/playerPersistence";

const ThreeBackground = lazy(() => import("./components/ThreeBackground"));
const OfficePage = lazy(() => import("./pages/OfficePage"));
const HeadquartersPage = lazy(() => import("./pages/HeadquartersPage"));

const PAGE_MAP = {
  "/portfolio": HomePage,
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

function getHQLoadingText() {
  const saved = loadHQPlayerState();
  if (!saved) {
    return "Loading Floor 05 — Main Portfolio Office...";
  }
  if (saved.floor === 5) {
    return "Restoring Floor 05 — Main Portfolio Office...";
  }
  if (saved.floor > 1) {
    return `Restoring Floor ${String(saved.floor).padStart(2, "0")}...`;
  }
  return "Restoring Corporate Headquarters...";
}

function AppShell() {
  const { currentPath } = useRouter();

  if (currentPath === "/") {
    return (
      <main className="office-shell">
        <Suspense
          fallback={
            <div className="office-loading" role="status" aria-live="polite">
              <span className="office-loading-spinner" aria-hidden="true" />
              <span>{getHQLoadingText()}</span>
            </div>
          }
        >
          <HeadquartersPage />
        </Suspense>
      </main>
    );
  }

  if (currentPath === "/office") {
    return (
      <main className="office-shell">
        <Suspense
          fallback={
            <div className="office-loading" role="status" aria-live="polite">
              <span className="office-loading-spinner" aria-hidden="true" />
              <span>Preparing your interactive office...</span>
            </div>
          }
        >
          <OfficePage />
        </Suspense>
      </main>
    );
  }

  return (
    <>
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
    </>
  );
}

function App() {
  return (
    <RouterProvider>
      <PageSEO />
      <AppShell />
    </RouterProvider>
  );
}

export default App;
