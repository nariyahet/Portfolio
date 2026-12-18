import Hero from "../components/Hero";
import { ROUTES } from "../config/routes";
import { Link } from "../context/RouterContext";
import "../styles/sections.css";

const exploreRoutes = ROUTES.filter((route) => route.path !== "/");

function HomePage() {
  return (
    <>
      <Hero />

      <section className="home-explore" aria-label="Explore portfolio pages">
        <div className="section-container">
          <div className="home-explore-header">
            <span className="section-label">EXPLORE PORTFOLIO</span>
            <h2>Browse Dedicated Sections</h2>
            <p>
              Navigate directly to each section to explore my background,
              technical stack, featured projects, services, and contact details.
            </p>
          </div>

          <div className="home-explore-grid">
            {exploreRoutes.map((route, index) => (
              <Link
                key={route.path}
                to={route.path}
                className="home-explore-card"
              >
                <div className="home-explore-top">
                  <span className="home-explore-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="home-explore-arrow" aria-hidden="true">
                    ↗
                  </span>
                </div>

                <h3>{route.label}</h3>
                <p>{route.shortDescription}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;
