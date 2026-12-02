import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import Seo from './Seo.jsx';
import { Logo } from './SiteLayout.jsx';
import ApiStatus from './ApiStatus.jsx';

const employeeLinks = [
  ['/employee', 'Inventory', true],
  ['/employee/add-stock', 'Add Stock'],
  ['/employee/cut-tape', 'Cut Tape'],
  ['/employee/history', 'Stock History'],
];

const adminLinks = [
  ['/admin', 'Dashboard', true],
  ['/admin/inventory', 'Inventory'],
  ['/admin/add-stock', 'Add Stock'],
  ['/admin/cut-tape', 'Cut Tape'],
  ['/admin/history', 'Stock History'],
  ['/admin/products', 'Products'],
  ['/admin/rolls', 'Rolls'],
  ['/admin/vendors', 'Vendors'],
];

export default function PortalLayout({ role }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const links = role === 'admin' ? adminLinks : employeeLinks;

  return (
    <div className="portal">
      <Seo title={`${role === 'admin' ? 'Admin' : 'Employee'} Portal`} description="Motobond Industries inventory management" path={`/${role}`} noindex />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-top">
          <Logo light />
          <span className="role-chip">{role === 'admin' ? 'Admin Portal' : 'Employee Portal'}</span>
        </div>
        <nav aria-label="Portal">
          {links.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end}>{label}</NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <ApiStatus />
          <Link to={role === 'admin' ? '/employee' : '/admin'}>Switch to {role === 'admin' ? 'Employee' : 'Admin'} Portal</Link>
          <Link to="/">← Company website</Link>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="portal-main">
        <div className="portal-topbar">
          <button className="menu-btn dark" onClick={() => setOpen(true)} aria-label="Open menu"><span /><span /><span /></button>
          <strong>{role === 'admin' ? 'Admin Portal' : 'Employee Portal'}</strong>
        </div>
        <div className="portal-content"><Outlet /></div>
      </div>
    </div>
  );
}
