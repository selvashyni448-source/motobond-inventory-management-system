import { useEffect, useMemo, useState } from 'react';

export function Spinner({ full }) {
  return (
    <div className={full ? 'spinner-full' : 'spinner-wrap'} role="status" aria-label="Loading">
      <div className="spinner" />
    </div>
  );
}

export function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onClose && <button type="button" className="alert-x" onClick={onClose} aria-label="Dismiss">×</button>}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, tone }) {
  return (
    <div className={`stat ${tone ? `stat-${tone}` : ''}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Progress({ value, max, tone }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="progress" aria-hidden="true">
      <div className={`progress-bar ${tone || ''}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// Search box + list, used where a plain <select> with 200 items would be painful.
export function ProductPicker({ products, value, onChange }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = t ? products.filter((p) => p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t)) : products;
    return list.slice(0, 60);
  }, [products, q]);

  return (
    <div className="picker">
      <input type="search" placeholder="Search by product name or SKU" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} />
      <div className="picker-list" role="listbox">
        {filtered.length === 0 && <div className="picker-empty">No products match</div>}
        {filtered.map((p) => (
          <button
            type="button"
            key={p._id}
            role="option"
            aria-selected={value === p._id}
            className={`picker-item ${value === p._id ? 'active' : ''}`}
            onClick={() => onChange(p._id)}
          >
            <span>{p.name}</span>
            <small>{p.sku}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
