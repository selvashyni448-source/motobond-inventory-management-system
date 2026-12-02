import { useState } from 'react';
import { api } from '../../api.js';
import { useApi } from '../../hooks.js';
import { Alert, Badge, Empty, Field, Modal, PageHeader, Spinner } from '../../components/ui.jsx';
import { fmtDate, fmtDateTime, fmtINR, fmtMetres } from '../../utils/format.js';

const blank = { name: '', contactPerson: '', email: '', phone: '', address: '', gstin: '' };

function VendorForm({ initial, onSaved, onClose }) {
  const [form, setForm] = useState(initial ? { ...blank, ...initial } : blank);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = 'Vendor name is required';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.phone && !/^[+\d][\d\s-]{6,}$/.test(form.phone)) e.phone = 'Enter a valid phone number';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setError('');
    try {
      if (initial?._id) await api.put(`/vendors/${initial._id}`, form);
      else await api.post('/vendors', form);
      onSaved();
    } catch (ex) { setError(ex.message); } finally { setBusy(false); }
  };

  return (
    <Modal title={initial?._id ? 'Edit vendor' : 'Add vendor'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Alert>{error}</Alert>
        <div className="form-grid">
          <div className="full"><Field label="Vendor name *" error={errors.name}><input value={form.name} onChange={set('name')} /></Field></div>
          <Field label="Contact person"><input value={form.contactPerson} onChange={set('contactPerson')} /></Field>
          <Field label="Phone" error={errors.phone}><input type="tel" value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Email" error={errors.email}><input type="email" value={form.email} onChange={set('email')} /></Field>
          <Field label="GSTIN"><input value={form.gstin} onChange={set('gstin')} /></Field>
          <div className="full"><Field label="Address"><textarea style={{ minHeight: 70 }} value={form.address} onChange={set('address')} /></Field></div>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save vendor'}</button>
        </div>
      </form>
    </Modal>
  );
}

function PurchaseHistory({ vendor, onClose }) {
  const { data, loading, error } = useApi(() => api.get(`/vendors/${vendor._id}/purchases`), [vendor._id]);
  return (
    <Modal title={`${vendor.name}: purchases`} onClose={onClose} wide>
      {loading && <Spinner />}
      <Alert>{error}</Alert>
      {data && (
        <>
          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Products purchased from this vendor</h3>
          {data.products.length === 0 ? <Empty>No purchases recorded.</Empty> : (
            <div className="table-wrap" style={{ marginBottom: 26 }}>
              <table>
                <thead><tr><th>Product</th><th className="num">Rolls</th><th className="num">Metres</th><th className="num">Spend</th><th>Last purchase</th></tr></thead>
                <tbody>{data.products.map((p) => (
                  <tr key={p._id}><td><strong>{p.name}</strong><span className="sub sku">{p.sku}</span></td><td className="num">{p.rolls}</td><td className="num">{fmtMetres(p.metres)}</td><td className="num">{fmtINR(p.spend)}</td><td>{fmtDate(p.lastPurchase)}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Purchase history</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Product</th><th>Roll</th><th className="num">Length</th><th className="num">Rate</th><th>Invoice</th></tr></thead>
              <tbody>{data.history.map((h) => (
                <tr key={h._id}><td>{fmtDateTime(h.createdAt)}</td><td>{h.product?.name}</td><td className="sku">{h.roll?.rollId}</td><td className="num">{fmtMetres(h.change)}</td><td className="num">{fmtINR(h.unitPrice)}</td><td className="sku">{h.invoiceNo || '-'}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}

export default function VendorManagement() {
  const { data: vendors, loading, error, reload } = useApi(() => api.get('/vendors'), []);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const toggle = async (v) => {
    setErr('');
    try { await api.patch(`/vendors/${v._id}/active`, { active: !v.active }); reload(); } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <PageHeader title="Vendor management" subtitle={vendors ? `${vendors.length} vendors` : ''}>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Add vendor</button>
      </PageHeader>
      <Alert>{error || err}</Alert>
      <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>
      <div className="panel panel-flush">
        {loading && !vendors ? <Spinner /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Vendor</th><th>Contact</th><th className="num">Rolls bought</th><th className="num">Metres</th><th className="num">Total spend</th><th>Status</th><th /></tr></thead>
              <tbody>
                {vendors?.map((v) => (
                  <tr key={v._id} style={{ opacity: v.active ? 1 : .6 }}>
                    <td><strong>{v.name}</strong><span className="sub">{v.address}</span></td>
                    <td>{v.contactPerson}<span className="sub">{v.phone}{v.email && ` · ${v.email}`}</span></td>
                    <td className="num">{v.rollsPurchased}</td>
                    <td className="num">{fmtMetres(v.metresPurchased)}</td>
                    <td className="num">{fmtINR(v.totalSpend)}</td>
                    <td>{v.active ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>}</td>
                    <td className="num" style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setViewing(v)}>Purchases</button>{' '}
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(v)}>Edit</button>{' '}
                      <button className="btn btn-ghost btn-sm" onClick={() => toggle(v)}>{v.active ? 'Deactivate' : 'Activate'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vendors?.length === 0 && <Empty>No vendors yet.</Empty>}
          </div>
        )}
      </div>
      {editing && <VendorForm initial={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setMsg('Vendor saved'); reload(); }} />}
      {viewing && <PurchaseHistory vendor={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
