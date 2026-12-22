import { useEffect, useState } from "react";
import { ROUTES } from "../config/routes";
import { Link, useRouter } from "../context/RouterContext";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { currentPath } = useRouter();

  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 850) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="site-header">
      <nav className="navbar-container" aria-label="Main navigation">
        <Link
          to="/portfolio"
          className="navbar-logo"
          onClick={() => setOpen(false)}
        >
          <span>&lt;</span>Het<span> /&gt;</span>
        </Link>

        <ul className={`navbar-links ${open ? "open" : ""}`}>
          {ROUTES.map((route) => {
            const isActive =
              route.path === "/portfolio"
                ? currentPath === "/portfolio"
                : currentPath === route.path ||
                  currentPath.startsWith(`${route.path}/`);

            return (
              <li key={route.path}>
                <Link
                  to={route.path}
                  className={isActive ? "active" : ""}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {route.label}
                </Link>
              </li>
            );
          })}

          <li className="navbar-office-mobile">
            <Link to="/" onClick={() => setOpen(false)}>
              Explore 3D Office
            </Link>
          </li>
        </ul>

        <div className="navbar-actions">
          <Link
            to="/"
            className="navbar-office-btn"
            onClick={() => setOpen(false)}
          >
            Explore 3D Office
          </Link>

          <Link
            to="/contact"
            className="navbar-cta"
            onClick={() => setOpen(false)}
          >
            Let's Talk
          </Link>
        </div>

        <button
          type="button"
          className={`menu-toggle ${open ? "open" : ""}`}
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          <span className="menu-icon">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
