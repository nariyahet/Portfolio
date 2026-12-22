import { ROUTES } from "../config/routes";
import { Link } from "../context/RouterContext";
import "../styles/sections.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/portfolio" className="footer-logo" aria-label="Het Nariya Home">
            HN
          </Link>

          <p>
            Software Developer & Full Stack Developer building modern,
            responsive and user-focused web applications.
          </p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/">3D Office</Link>
          {ROUTES.map((route) => (
            <Link key={route.path} to={route.path}>
              {route.label}
            </Link>
          ))}
        </nav>

        <div className="footer-socials">
          <a
            href="https://github.com/nariyahet"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>

          <a
            href="https://www.linkedin.com/in/het-nariya-ba4842340/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>

          <a href="mailto:nariyahet49@gmail.com">Email</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {currentYear} Het Nariya. All rights reserved.</p>

        <button
          type="button"
          className="back-to-top footer-top-btn"
          onClick={handleBackToTop}
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}

export default Footer;
