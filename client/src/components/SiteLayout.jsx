import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

export function Logo({ light }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="Motobond Industries home">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="none" stroke="#ff6a13" strokeWidth="9" />
        <circle cx="32" cy="32" r="7" fill="currentColor" />
      </svg>
      <span>Motobond<em>Industries</em></span>
    </Link>
  );
}

const links = [
  ['/products', 'Products'],
  ['/industries', 'Industries'],
  ['/capabilities', 'Capabilities'],
  ['/contact', 'Contact'],
];

export default function SiteLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <header className="site-header">
        <div className="container header-row">
          <Logo />
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            <span /><span /><span />
          </button>
          <nav className={`site-nav ${open ? 'open' : ''}`} aria-label="Main">
            {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
            <span className="nav-sep" />
            <Link to="/employee" className="nav-portal">Employee Portal</Link>
            <Link to="/admin" className="btn btn-primary btn-sm">Admin Portal</Link>
          </nav>
        </div>
      </header>

      <main><Outlet /></main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <Logo light />
            <p>Precision adhesive tape solutions for automotive branding and stickering applications.</p>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/products">Products</Link>
            <Link to="/industries">Industries</Link>
            <Link to="/capabilities">Capabilities</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <h4>Portals</h4>
            <Link to="/employee">Employee Portal</Link>
            <Link to="/admin">Admin Portal</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <p>Motobond Industries<br />Ambattur Industrial Estate<br />Chennai, Tamil Nadu 600058</p>
            <a href="mailto:sales@motobondindustries.com">sales@motobondindustries.com</a>
            <a href="tel:+914440001234">+91 44 4000 1234</a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</span>
        </div>
      </footer>
    </>
  );
}
