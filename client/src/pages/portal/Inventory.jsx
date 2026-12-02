import { Fragment, useState } from 'react';
import { api, qs } from '../../api.js';
import { useApi, useDebounced } from '../../hooks.js';
import { Alert, Badge, Empty, Field, Modal, PageHeader, Progress, Spinner } from '../../components/ui.jsx';
import { fmtDate, fmtMetres } from '../../utils/format.js';

function RollList({ product, onChanged }) {
  const { data: rolls, loading, error, reload } = useApi(() => api.get(`/products/${product._id}/rolls`), [product._id]);
  const [damageRoll, setDamageRoll] = useState(null);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const markDamaged = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await api.post('/stock/damage', { rollId: damageRoll._id, reason });
      setMsg(res.message);
      setDamageRoll(null);
      setReason('');
      reload();
      onChanged();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  return (
    <div className="rolls-box">
      <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>
      {loading && <Spinner />}
      {error && <Alert>{error}</Alert>}
      {rolls && rolls.length === 0 && <Empty>No available rolls for this product.</Empty>}
      {rolls && rolls.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Roll ID</th><th>Vendor</th><th>Received</th><th className="num">Original</th><th className="num">Remaining</th><th>Usage</th><th /></tr></thead>
            <tbody>
              {rolls.map((r) => {
                const pct = r.remainingLength / r.originalLength;
                return (
                  <tr key={r._id}>
                    <td className="sku">{r.rollId}</td>
                    <td>{r.vendor?.name}</td>
                    <td>{fmtDate(r.receivedAt)}</td>
                    <td className="num">{fmtMetres(r.originalLength)}</td>
                    <td className="num"><strong>{fmtMetres(r.remainingLength)}</strong></td>
                    <td><Progress value={r.remainingLength} max={r.originalLength} tone={pct < 0.15 ? 'bad' : pct < 0.4 ? 'warn' : ''} /></td>
                    <td className="num"><button className="btn btn-danger btn-sm" onClick={() => { setDamageRoll(r); setErr(''); }}>Mark damaged</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {damageRoll && (
        <Modal title={`Mark ${damageRoll.rollId} as damaged`} onClose={() => setDamageRoll(null)}>
          <form onSubmit={markDamaged}>
            <p className="muted" style={{ marginBottom: 16 }}>This removes the remaining {fmtMetres(damageRoll.remainingLength)} from available inventory. The action is recorded in stock history.</p>
            <Alert>{err}</Alert>
            <Field label="Reason *"><textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. adhesive contaminated, water damage" /></Field>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setDamageRoll(null)}>Cancel</button>
              <button className="btn btn-danger">Mark as damaged</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default function Inventory() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null);
  const q = useDebounced(search);

  const { data: categories } = useApi(() => api.get('/products/categories'), []);
  const { data: items, loading, error, reload } = useApi(() => api.get(`/inventory?${qs({ search: q, category, status })}`), [q, category, status]);

  const totalRolls = items?.reduce((s, i) => s + i.rollCount, 0) || 0;
  const totalMetres = items?.reduce((s, i) => s + i.totalLength, 0) || 0;

  return (
    <>
      <PageHeader title="Inventory" subtitle={items ? `${items.length} products · ${totalRolls} rolls · ${fmtMetres(totalMetres)} available` : 'Available tape stock'} />
      <div className="toolbar">
        <input className="grow" type="search" placeholder="Search by product name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search inventory" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories?.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by stock status">
          <option value="">All stock levels</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className="panel panel-flush">
        {error && <div style={{ padding: 16 }}><Alert>{error}</Alert></div>}
        {loading && !items ? <Spinner /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Category</th><th className="num">Rolls</th><th className="num">Total length</th><th>Status</th></tr>
              </thead>
              <tbody>
                {items?.map((p) => (
                  <Fragment key={p._id}>
                    <tr className="clickable" onClick={() => setOpen(open === p._id ? null : p._id)} aria-expanded={open === p._id}>
                      <td><strong>{p.name}</strong><span className="sub">{p.widthMm} mm × {p.thicknessMicron} µm · {p.brand}</span></td>
                      <td className="sku">{p.sku}</td>
                      <td>{p.category}</td>
                      <td className="num">{p.rollCount}</td>
                      <td className="num"><strong>{fmtMetres(p.totalLength)}</strong></td>
                      <td>{p.rollCount === 0 ? <Badge tone="red">Out of stock</Badge> : p.lowStock ? <Badge tone="amber">Low stock</Badge> : <Badge tone="green">In stock</Badge>}</td>
                    </tr>
                    {open === p._id && (
                      <tr className="expanded-row"><td colSpan={6}><RollList product={p} onChanged={reload} /></td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
            {items?.length === 0 && <Empty>No products match your search.</Empty>}
          </div>
        )}
      </div>
      <p className="muted" style={{ fontSize: '.85rem' }}>Select a product row to see each roll and its remaining length.</p>
    </>
  );
}
