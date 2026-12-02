import { useState } from 'react';
import { api, qs } from '../../api.js';
import { useApi, useDebounced } from '../../hooks.js';
import { Alert, Badge, Empty, PageHeader, Spinner } from '../../components/ui.jsx';
import { fmtDateTime, fmtINR, fmtMetres } from '../../utils/format.js';

const tone = { RECEIVE: 'green', CUT: 'blue', ADJUST: 'amber', DAMAGE: 'red' };
const label = { RECEIVE: 'Received', CUT: 'Consumed', ADJUST: 'Adjusted', DAMAGE: 'Damaged' };

export default function History() {
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounced(search);

  const { data, loading, error } = useApi(() => api.get(`/stock/history?${qs({ type, search: q, from, to, page, limit: 20 })}`), [type, q, from, to, page]);

  const reset = (setter) => (e) => { setter(e.target.value); setPage(1); };

  return (
    <>
      <PageHeader title="Stock history" subtitle="Every receipt, cut, adjustment and write-off with date and time." />
      <div className="toolbar">
        <input className="grow" type="search" placeholder="Search by product, SKU or roll ID" value={search} onChange={reset(setSearch)} aria-label="Search history" />
        <select value={type} onChange={reset(setType)} aria-label="Transaction type">
          <option value="">All transactions</option>
          <option value="RECEIVE">Stock received</option>
          <option value="CUT">Stock consumed (cuts)</option>
          <option value="ADJUST">Adjustments</option>
          <option value="DAMAGE">Damaged</option>
        </select>
        <input type="date" value={from} onChange={reset(setFrom)} aria-label="From date" />
        <input type="date" value={to} onChange={reset(setTo)} aria-label="To date" />
      </div>
      <Alert>{error}</Alert>
      <div className="panel panel-flush">
        {loading && !data ? <Spinner /> : (
          <>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date & time</th><th>Type</th><th>Product</th><th>Roll</th><th className="num">Change</th><th className="num">Before → After</th><th>Details</th></tr></thead>
                <tbody>
                  {data?.items.map((t) => (
                    <tr key={t._id}>
                      <td>{fmtDateTime(t.createdAt)}</td>
                      <td><Badge tone={tone[t.type]}>{label[t.type]}</Badge></td>
                      <td><strong>{t.product?.name}</strong><span className="sub sku">{t.product?.sku}</span></td>
                      <td className="sku">{t.roll?.rollId}</td>
                      <td className="num" style={{ color: t.change < 0 ? 'var(--red)' : 'var(--green)', fontWeight: 600 }}>{t.change > 0 ? '+' : ''}{fmtMetres(t.change)}</td>
                      <td className="num">{fmtMetres(t.lengthBefore)} → {fmtMetres(t.lengthAfter)}</td>
                      <td className="muted" style={{ fontSize: '.84rem' }}>
                        {t.type === 'RECEIVE' && <>{t.vendor?.name}{t.invoiceNo && ` · ${t.invoiceNo}`} · {fmtINR(t.unitPrice)}/m</>}
                        {t.type === 'CUT' && (t.reference || '')}
                        {(t.type === 'ADJUST' || t.type === 'DAMAGE') && t.note}
                        {t.performedBy && <span className="sub">by {t.performedBy}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data?.items.length === 0 && <Empty>No transactions found.</Empty>}
            </div>
            {data && (
              <div className="pagination">
                <span>{data.total} records · page {data.page} of {data.pages}</span>
                <span style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                  <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
