
import { useState } from "react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  
const links = [
  { label: "Home", href: "#home" },
  { label: "Candidates", href: "#candidate-list" },
  { label: "Compare Candidates", href: "#compare" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Dashboard", href: "#dashboard" },
];


  return (
    <header className="eca-navbar">
      <a className="eca-brand" href="#home">
        <span className="eca-brand-mark">E</span>
        <span>ELECTION CANDIDATE ANALYZER</span>
      </a>

      <button
        className="eca-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={`eca-nav-links ${menuOpen ? "eca-nav-open" : ""}`}>
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;