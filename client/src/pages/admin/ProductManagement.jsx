import { useState } from 'react';
import { api, qs } from '../../api.js';
import { useApi, useDebounced } from '../../hooks.js';
import { Alert, Badge, Empty, Field, Modal, PageHeader, Spinner } from '../../components/ui.jsx';
import { fmtINR, fmtMetres } from '../../utils/format.js';

const blank = { name: '', sku: '', category: '', widthMm: '', thicknessMicron: '', brand: '', standardRollLength: '', purchasePrice: '', sellingPrice: '', minStock: '' };

function ProductForm({ initial, categories, onSaved, onClose }) {
  const [form, setForm] = useState(initial ? { ...blank, ...initial } : blank);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    ['name', 'sku', 'category', 'brand'].forEach((k) => { if (!String(form[k]).trim()) e[k] = 'Required'; });
    ['widthMm', 'thicknessMicron', 'standardRollLength'].forEach((k) => { if (!(Number(form[k]) > 0)) e[k] = 'Must be greater than 0'; });
    ['purchasePrice', 'sellingPrice', 'minStock'].forEach((k) => { if (form[k] === '' || Number(form[k]) < 0) e[k] = 'Enter 0 or more'; });
    if (!e.purchasePrice && !e.sellingPrice && Number(form.sellingPrice) < Number(form.purchasePrice)) e.sellingPrice = 'Selling price is below purchase price';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setError('');
    try {
      if (initial?._id) await api.put(`/products/${initial._id}`, form);
      else await api.post('/products', form);
      onSaved();
    } catch (ex) { setError(ex.message); } finally { setBusy(false); }
  };

  return (
    <Modal title={initial?._id ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={submit} noValidate>
        <Alert>{error}</Alert>
        <div className="form-grid">
          <Field label="Product name *" error={errors.name}><input value={form.name} onChange={set('name')} /></Field>
          <Field label="SKU *" error={errors.sku}><input value={form.sku} onChange={set('sku')} style={{ textTransform: 'uppercase' }} /></Field>
          <Field label="Category / type *" error={errors.category}>
            <input list="cat-list" value={form.category} onChange={set('category')} />
            <datalist id="cat-list">{categories?.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Brand / manufacturer *" error={errors.brand}><input value={form.brand} onChange={set('brand')} /></Field>
          <Field label="Width (mm) *" error={errors.widthMm}><input type="number" min="0" step="0.1" value={form.widthMm} onChange={set('widthMm')} /></Field>
          <Field label="Thickness (µm) *" error={errors.thicknessMicron}><input type="number" min="0" step="1" value={form.thicknessMicron} onChange={set('thicknessMicron')} /></Field>
          <Field label="Standard roll length (m) *" error={errors.standardRollLength}><input type="number" min="0" step="0.01" value={form.standardRollLength} onChange={set('standardRollLength')} /></Field>
          <Field label="Minimum stock level (m) *" error={errors.minStock} hint="Low-stock alert triggers below this"><input type="number" min="0" step="1" value={form.minStock} onChange={set('minStock')} /></Field>
          <Field label="Purchase price (₹ / m) *" error={errors.purchasePrice}><input type="number" min="0" step="0.01" value={form.purchasePrice} onChange={set('purchasePrice')} /></Field>
          <Field label="Selling price (₹ / m) *" error={errors.sellingPrice}><input type="number" min="0" step="0.01" value={form.sellingPrice} onChange={set('sellingPrice')} /></Field>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function ProductManagement() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [active, setActive] = useState('');
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const q = useDebounced(search);

  const { data: categories, reload: reloadCats } = useApi(() => api.get('/products/categories'), []);
  const { data: products, loading, error: loadError, reload } = useApi(() => api.get(`/products?${qs({ search: q, category, active })}`), [q, category, active]);

  const toggle = async (p) => {
    setError(''); setMsg('');
    try {
      await api.patch(`/products/${p._id}/active`, { active: !p.active });
      setMsg(`${p.name} ${p.active ? 'deactivated' : 'activated'}`);
      reload();
    } catch (e) { setError(e.message); }
  };

  const saved = () => { setEditing(null); setMsg('Product saved'); reload(); reloadCats(); };

  return (
    <>
      <PageHeader title="Product management" subtitle={products ? `${products.length} products` : ''}>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Add product</button>
      </PageHeader>
      <div className="toolbar">
        <input className="grow" type="search" placeholder="Search name, SKU or brand" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories?.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={active} onChange={(e) => setActive(e.target.value)} aria-label="Status">
          <option value="">Active and inactive</option>
          <option value="true">Active only</option>
          <option value="false">Inactive only</option>
        </select>
      </div>
      <Alert>{error || loadError}</Alert>
      <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>
      <div className="panel panel-flush">
        {loading && !products ? <Spinner /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th className="num">Size</th><th className="num">Roll</th><th className="num">Buy / Sell (per m)</th><th className="num">Min stock</th><th>Status</th><th /></tr></thead>
              <tbody>
                {products?.map((p) => (
                  <tr key={p._id} style={{ opacity: p.active ? 1 : .6 }}>
                    <td><strong>{p.name}</strong><span className="sub">{p.brand}</span></td>
                    <td className="sku">{p.sku}</td>
                    <td>{p.category}</td>
                    <td className="num">{p.widthMm} mm<span className="sub">{p.thicknessMicron} µm</span></td>
                    <td className="num">{fmtMetres(p.standardRollLength)}</td>
                    <td className="num">{fmtINR(p.purchasePrice)} / {fmtINR(p.sellingPrice)}</td>
                    <td className="num">{fmtMetres(p.minStock)}</td>
                    <td>{p.active ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>}</td>
                    <td className="num" style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(p)}>Edit</button>{' '}
                      <button className={`btn btn-sm ${p.active ? 'btn-danger' : 'btn-ghost'}`} onClick={() => toggle(p)}>{p.active ? 'Deactivate' : 'Activate'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products?.length === 0 && <Empty>No products found.</Empty>}
          </div>
        )}
      </div>
      {editing && <ProductForm initial={editing._id ? editing : null} categories={categories} onSaved={saved} onClose={() => setEditing(null)} />}
    </>
  );
}
