import { Link } from "../context/RouterContext";
import "../styles/sections.css";

function NotFoundPage() {
  return (
    <div className="subpage-shell">
      <section className="section not-found-section">
        <div className="section-container">
          <div className="not-found-card">
            <span className="section-label">404 ERROR</span>
            <h1>Page Not Found</h1>
            <p>
              The page you requested does not exist or may have moved. Use the
              links below to return to the portfolio.
            </p>

            <div className="not-found-actions">
              <Link to="/" className="hero-btn primary-btn">
                Explore 3D Office
              </Link>
              <Link to="/portfolio" className="hero-btn secondary-btn">
                View 2D Portfolio
              </Link>
              <Link to="/projects" className="hero-btn secondary-btn">
                View Projects
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default NotFoundPage;
