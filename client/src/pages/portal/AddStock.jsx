import { useMemo, useState } from 'react';
import { api } from '../../api.js';
import { useApi } from '../../hooks.js';
import { Alert, Field, PageHeader, ProductPicker, Spinner } from '../../components/ui.jsx';
import { fmtINR, fmtMetres, todayISO } from '../../utils/format.js';

const blank = { productId: '', vendorId: '', rolls: '', lengthPerRoll: '', pricePerMetre: '', invoiceNo: '', purchaseDate: todayISO(), note: '', performedBy: '' };

export default function AddStock() {
  const { data: products, loading: lp, error: ep } = useApi(() => api.get('/products?active=true'), []);
  const { data: vendors, loading: lv, error: ev } = useApi(() => api.get('/vendors?active=true'), []);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const product = useMemo(() => products?.find((p) => p._id === form.productId), [products, form.productId]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickProduct = (id) => {
    const p = products.find((x) => x._id === id);
    setForm({ ...form, productId: id, lengthPerRoll: p.standardRollLength, pricePerMetre: p.purchasePrice });
  };

  const rolls = Number(form.rolls) || 0;
  const len = Number(form.lengthPerRoll) || 0;
  const price = Number(form.pricePerMetre) || 0;

  const validate = () => {
    const e = {};
    if (!form.productId) e.productId = 'Select a product';
    if (!form.vendorId) e.vendorId = 'Select a vendor';
    if (!Number.isInteger(Number(form.rolls)) || Number(form.rolls) < 1 || Number(form.rolls) > 500) e.rolls = 'Enter a whole number from 1 to 500';
    if (!(Number(form.lengthPerRoll) > 0)) e.lengthPerRoll = 'Length must be greater than 0';
    if (form.pricePerMetre === '' || Number(form.pricePerMetre) < 0) e.pricePerMetre = 'Enter the price per metre (0 or more)';
    if (!form.purchaseDate) e.purchaseDate = 'Select the purchase date';
    else if (form.purchaseDate > todayISO()) e.purchaseDate = 'Date cannot be in the future';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setError(''); setResult(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const res = await api.post('/stock/receive', form);
      setResult(res);
      setForm({ ...blank, purchaseDate: todayISO() });
    } catch (ex) {
      setError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  if (lp || lv) return <Spinner />;

  return (
    <>
      <PageHeader title="Add new stock" subtitle="Record rolls received from a vendor. Inventory updates immediately." />
      <Alert>{ep || ev || error}</Alert>
      {result && (
        <Alert type="success" onClose={() => setResult(null)}>
          {result.message}: {fmtMetres(result.totalMetres)} added. Roll IDs: {result.rolls.map((r) => r.rollId).join(', ')}
        </Alert>
      )}
      <form onSubmit={submit} noValidate className="two-col">
        <div className="panel">
          <span className="step-label">1 · Product</span>
          <Field label="Select product *" error={errors.productId}>
            <ProductPicker products={products || []} value={form.productId} onChange={pickProduct} />
          </Field>
          {product && <p className="muted" style={{ marginTop: 12, fontSize: '.88rem' }}>Selected: <strong>{product.name}</strong> ({product.sku})</p>}
        </div>

        <div className="panel">
          <span className="step-label">2 · Purchase details</span>
          <div className="form-grid">
            <div className="full">
              <Field label="Vendor *" error={errors.vendorId}>
                <select value={form.vendorId} onChange={set('vendorId')}>
                  <option value="">Select vendor</option>
                  {vendors?.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Number of rolls *" error={errors.rolls}><input type="number" min="1" step="1" inputMode="numeric" value={form.rolls} onChange={set('rolls')} /></Field>
            <Field label="Length per roll (m) *" error={errors.lengthPerRoll}><input type="number" min="0" step="0.01" inputMode="decimal" value={form.lengthPerRoll} onChange={set('lengthPerRoll')} /></Field>
            <Field label="Price per metre (₹) *" error={errors.pricePerMetre}><input type="number" min="0" step="0.01" inputMode="decimal" value={form.pricePerMetre} onChange={set('pricePerMetre')} /></Field>
            <Field label="Purchase date *" error={errors.purchaseDate}><input type="date" max={todayISO()} value={form.purchaseDate} onChange={set('purchaseDate')} /></Field>
            <Field label="Invoice / PO number"><input value={form.invoiceNo} onChange={set('invoiceNo')} /></Field>
            <Field label="Received by"><input value={form.performedBy} onChange={set('performedBy')} /></Field>
            <div className="full"><Field label="Notes"><input value={form.note} onChange={set('note')} /></Field></div>
          </div>

          <div className="summary-box" style={{ marginTop: 20 }}>
            <div><span>Rolls</span><strong>{rolls}</strong></div>
            <div><span>Total length</span><strong>{fmtMetres(rolls * len)}</strong></div>
            <div className="big"><span>Purchase value</span><strong>{fmtINR(rolls * len * price)}</strong></div>
          </div>
          <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Add to inventory'}</button></div>
        </div>
      </form>
    </>
  );
}
