import { useState } from 'react';
import { api, qs } from '../../api.js';
import { useApi, useDebounced } from '../../hooks.js';
import { Alert, Badge, Empty, Modal, PageHeader, Progress, Spinner } from '../../components/ui.jsx';
import { fmtDate, fmtDateTime, fmtINR, fmtMetres } from '../../utils/format.js';

const statusTone = { available: 'green', depleted: 'neutral', damaged: 'red' };
const txTone = { RECEIVE: 'green', CUT: 'blue', ADJUST: 'amber', DAMAGE: 'red' };
const txLabel = { RECEIVE: 'Received', CUT: 'Cut', ADJUST: 'Adjusted', DAMAGE: 'Damaged' };

function RollDetail({ id, onClose }) {
  const { data: r, loading, error } = useApi(() => api.get(`/rolls/${id}`), [id]);
  return (
    <Modal title={r ? `Roll ${r.rollId}` : 'Roll details'} onClose={onClose} wide>
      {loading && <Spinner />}
      <Alert>{error}</Alert>
      {r && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="stat"><span className="stat-label">Status</span><Badge tone={statusTone[r.status]}>{r.status}</Badge></div>
            <div className="stat"><span className="stat-label">Original</span><strong className="stat-value">{fmtMetres(r.originalLength)}</strong></div>
            <div className="stat"><span className="stat-label">Remaining</span><strong className="stat-value">{fmtMetres(r.remainingLength)}</strong></div>
            <div className="stat"><span className="stat-label">Cost / m</span><strong className="stat-value">{fmtINR(r.unitCost)}</strong></div>
          </div>
          <p style={{ marginBottom: 6 }}><strong>{r.product?.name}</strong> <span className="sku">({r.product?.sku})</span></p>
          <p className="muted" style={{ marginBottom: 18, fontSize: '.9rem' }}>
            {r.product?.category} · {r.product?.widthMm} mm × {r.product?.thicknessMicron} µm · Vendor: {r.vendor?.name} · Received {fmtDate(r.receivedAt)}{r.invoiceNo && ` · ${r.invoiceNo}`}
            {r.damageReason && <> · Damage reason: {r.damageReason}</>}
          </p>
          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Movement history</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>When</th><th>Type</th><th className="num">Change</th><th className="num">Before → After</th><th>Details</th></tr></thead>
              <tbody>
                {r.transactions.map((t) => (
                  <tr key={t._id}>
                    <td>{fmtDateTime(t.createdAt)}</td>
                    <td><Badge tone={txTone[t.type]}>{txLabel[t.type]}</Badge></td>
                    <td className="num" style={{ color: t.change < 0 ? 'var(--red)' : 'var(--green)', fontWeight: 600 }}>{t.change > 0 ? '+' : ''}{fmtMetres(t.change)}</td>
                    <td className="num">{fmtMetres(t.lengthBefore)} → {fmtMetres(t.lengthAfter)}</td>
                    <td className="muted">{t.reference || t.note || t.invoiceNo || ''}{t.performedBy && <span className="sub">by {t.performedBy}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}

export default function Rolls() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [vendor, setVendor] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const q = useDebounced(search);

  const { data: vendors } = useApi(() => api.get('/vendors'), []);
  const { data, loading, error } = useApi(() => api.get(`/rolls?${qs({ search: q, status, vendor, page, limit: 25 })}`), [q, status, vendor, page]);
  const change = (setter) => (e) => { setter(e.target.value); setPage(1); };

  return (
    <>
      <PageHeader title="Rolls" subtitle={data ? `${data.total} rolls matching filters` : 'Every roll with its own ID and remaining length'} />
      <div className="toolbar">
        <input className="grow" type="search" placeholder="Search roll ID, product, SKU or invoice" value={search} onChange={change(setSearch)} aria-label="Search rolls" />
        <select value={status} onChange={change(setStatus)} aria-label="Roll status">
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="depleted">Used up</option>
          <option value="damaged">Damaged</option>
        </select>
        <select value={vendor} onChange={change(setVendor)} aria-label="Vendor">
          <option value="">All vendors</option>
          {vendors?.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
        </select>
      </div>
      <Alert>{error}</Alert>
      <div className="panel panel-flush">
        {loading && !data ? <Spinner /> : (
          <>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Roll ID</th><th>Product</th><th>Vendor</th><th>Received</th><th className="num">Original</th><th className="num">Remaining</th><th>Usage</th><th>Status</th></tr></thead>
                <tbody>
                  {data?.items.map((r) => (
                    <tr key={r._id} className="clickable" onClick={() => setOpen(r._id)}>
                      <td className="sku">{r.rollId}</td>
                      <td><strong>{r.product?.name}</strong><span className="sub sku">{r.product?.sku}</span></td>
                      <td>{r.vendor?.name}</td>
                      <td>{fmtDate(r.receivedAt)}</td>
                      <td className="num">{fmtMetres(r.originalLength)}</td>
                      <td className="num"><strong>{fmtMetres(r.remainingLength)}</strong></td>
                      <td><Progress value={r.remainingLength} max={r.originalLength} /></td>
                      <td><Badge tone={statusTone[r.status]}>{r.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data?.items.length === 0 && <Empty>No rolls found.</Empty>}
            </div>
            {data && (
              <div className="pagination">
                <span>Page {data.page} of {data.pages}</span>
                <span style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                  <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
                </span>
              </div>
            )}
          </>
        )}
      </div>
      {open && <RollDetail id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
