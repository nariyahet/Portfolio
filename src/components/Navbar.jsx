import { useEffect, useState } from "react";

function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = document.querySelectorAll("main section[id]");

    const handleScroll = () => {
      let current = "home";

      sections.forEach((section) => {
        const top = section.offsetTop - 140;

        if (window.scrollY >= top) {
          current = section.id;
        }
      });

      setActive(current);
    };

    const handleResize = () => {
      if (window.innerWidth > 850) {
        setOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleClick = (id) => {
    setOpen(false);

    const section = document.getElementById(id);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const navItems = [
    ["home", "Home"],
    ["about", "About"],
    ["skills", "Skills"],
    ["projects", "Projects"],
    ["services", "Services"],
    ["experience", "Experience"],
    ["contact", "Contact"],
  ];

  return (
    <header className="site-header">
      <nav className="navbar-container">
        <a
          href="#home"
          className="navbar-logo"
          onClick={(e) => {
            e.preventDefault();
            handleClick("home");
          }}
        >
          <span>&lt;</span>Het<span> /&gt;</span>
        </a>

        <ul className={`navbar-links ${open ? "open" : ""}`}>
          {navItems.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={active === id ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick(id);
                }}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#contact"
          className="navbar-cta"
          onClick={(e) => {
            e.preventDefault();
            handleClick("contact");
          }}
        >
          Let's Talk
        </a>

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