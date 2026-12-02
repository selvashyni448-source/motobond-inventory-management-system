import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api.js';
import { useApi } from '../../hooks.js';
import { Alert, Empty, Field, PageHeader, ProductPicker, Progress, Spinner } from '../../components/ui.jsx';
import { fmtMetres } from '../../utils/format.js';

export default function CutTape() {
  const { data: products, loading, error: pe } = useApi(() => api.get('/products?active=true'), []);
  const [productId, setProductId] = useState('');
  const [rolls, setRolls] = useState(null);
  const [rollId, setRollId] = useState('');
  const [length, setLength] = useState('');
  const [reference, setReference] = useState('');
  const [performedBy, setPerformedBy] = useState('');
  const [error, setError] = useState('');
  const [lengthError, setLengthError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const loadRolls = (id) => {
    setRolls(null);
    return api.get(`/products/${id}/rolls`).then(setRolls).catch((e) => setError(e.message));
  };

  useEffect(() => {
    if (productId) { setRollId(''); setLength(''); loadRolls(productId); }
  }, [productId]);

  const roll = useMemo(() => rolls?.find((r) => r._id === rollId), [rolls, rollId]);
  const cut = Number(length);
  const remainingAfter = roll && cut > 0 ? Math.round((roll.remainingLength - cut) * 100) / 100 : null;
  const tooLong = roll && cut > roll.remainingLength;

  const submit = async (ev) => {
    ev.preventDefault();
    setError(''); setSuccess('');
    if (!roll) return setLengthError('Select a roll first');
    if (!(cut > 0)) return setLengthError('Enter a cutting length greater than 0');
    if (tooLong) return setLengthError(`Only ${fmtMetres(roll.remainingLength)} available on this roll`);
    setLengthError('');
    setBusy(true);
    try {
      const res = await api.post('/stock/cut', { rollId, length: cut, reference, performedBy });
      setSuccess(`${res.message}. Remaining on ${res.rollId}: ${fmtMetres(res.remainingLength)}${res.status === 'depleted' ? ' (roll fully used)' : ''}.`);
      setLength(''); setRollId('');
      await loadRolls(productId);
    } catch (ex) {
      setError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader title="Tape cutting" subtitle="Select a roll, enter the length to cut and the remaining length is saved on the same roll." />
      <Alert>{pe || error}</Alert>
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      <form className="two-col" onSubmit={submit} noValidate>
        <div className="panel">
          <span className="step-label">1 · Product</span>
          <ProductPicker products={products || []} value={productId} onChange={setProductId} />
        </div>

        <div className="panel">
          <span className="step-label">2 · Roll and length</span>
          {!productId && <Empty>Select a product to see its available rolls.</Empty>}
          {productId && !rolls && <Spinner />}
          {rolls && rolls.length === 0 && <Empty>No available rolls for this product.</Empty>}
          {rolls && rolls.length > 0 && (
            <>
              <div className="roll-options" role="radiogroup" aria-label="Available rolls">
                {rolls.map((r) => (
                  <button type="button" key={r._id} role="radio" aria-checked={rollId === r._id} className={`roll-option ${rollId === r._id ? 'active' : ''}`} onClick={() => { setRollId(r._id); setLengthError(''); }}>
                    <span className="sku">{r.rollId}</span>
                    <span><strong>{fmtMetres(r.remainingLength)}</strong> <small className="muted">of {fmtMetres(r.originalLength)}</small></span>
                    <span className="muted" style={{ fontSize: '.8rem' }}>{r.vendor?.name}</span>
                    <Progress value={r.remainingLength} max={r.originalLength} />
                  </button>
                ))}
              </div>

              <div className="form-grid" style={{ marginTop: 20 }}>
                <div className="full">
                  <Field label="Length to cut (m) *" error={lengthError || (tooLong ? `Only ${fmtMetres(roll.remainingLength)} available` : '')}>
                    <input type="number" min="0" step="0.01" inputMode="decimal" value={length} onChange={(e) => { setLength(e.target.value); setLengthError(''); }} disabled={!roll} />
                  </Field>
                </div>
                <Field label="Job / work order"><input value={reference} onChange={(e) => setReference(e.target.value)} /></Field>
                <Field label="Cut by"><input value={performedBy} onChange={(e) => setPerformedBy(e.target.value)} /></Field>
              </div>

              <div className="summary-box" style={{ marginTop: 18 }}>
                <div><span>Roll length before</span><strong>{roll ? fmtMetres(roll.remainingLength) : '-'}</strong></div>
                <div><span>Cutting length</span><strong>{cut > 0 ? fmtMetres(cut) : '-'}</strong></div>
                <div className="big"><span>Remaining after cut</span><strong style={{ color: tooLong ? 'var(--red)' : undefined }}>{remainingAfter !== null ? fmtMetres(remainingAfter) : '-'}</strong></div>
              </div>
              <div className="form-actions"><button className="btn btn-primary" disabled={busy || !roll || tooLong}>{busy ? 'Saving…' : 'Confirm cut'}</button></div>
            </>
          )}
        </div>
      </form>
    </>
  );
}
