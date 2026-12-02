import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { useApi } from '../../hooks.js';
import { Alert, Badge, Empty, PageHeader, Progress, Spinner, Stat } from '../../components/ui.jsx';
import { fmtDateTime, fmtINR, fmtMetres } from '../../utils/format.js';

const tone = { RECEIVE: 'green', CUT: 'blue', ADJUST: 'amber', DAMAGE: 'red' };
const label = { RECEIVE: 'Received', CUT: 'Consumed', ADJUST: 'Adjusted', DAMAGE: 'Damaged' };

export default function Dashboard() {
  const { data, loading, error, reload } = useApi(() => api.get('/dashboard'), []);
  if (loading && !data) return <Spinner />;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Live overview of Motobond Industries tape inventory.">
        <button className="btn btn-ghost" onClick={reload}>Refresh</button>
        <Link to="/admin/add-stock" className="btn btn-primary">Add stock</Link>
      </PageHeader>
      <Alert>{error}</Alert>
      {data && (
        <>
          <div className="stats-grid">
            <Stat label="Total products" value={data.totalProducts} hint="Active products" />
            <Stat label="Available rolls" value={data.totalRolls.toLocaleString('en-IN')} hint="Excludes damaged / used up" />
            <Stat label="Available inventory" value={fmtMetres(data.totalMetres)} hint="Across all rolls" />
            <Stat label="Inventory value" value={fmtINR(data.totalValue)} hint="At purchase cost" />
            <Stat label="Low-stock products" value={data.lowStockCount} tone={data.lowStockCount ? 'warn' : undefined} hint="Below minimum level" />
          </div>

          <div className="panel panel-flush">
            <div className="panel-head"><h2>Low-stock alerts</h2><Link to="/admin/products" className="btn btn-ghost btn-sm">Manage minimums</Link></div>
            {data.lowStock.length === 0 ? <Empty>All products are above their minimum stock level.</Empty> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th className="num">Rolls</th><th className="num">Available</th><th className="num">Minimum</th><th>Level</th></tr></thead>
                  <tbody>
                    {data.lowStock.map((p) => (
                      <tr key={p._id}>
                        <td><strong>{p.name}</strong><span className="sub sku">{p.sku}</span></td>
                        <td className="num">{p.rollCount}</td>
                        <td className="num"><strong>{fmtMetres(p.totalLength)}</strong></td>
                        <td className="num">{fmtMetres(p.minStock)}</td>
                        <td style={{ minWidth: 140 }}>{p.rollCount === 0 ? <Badge tone="red">Out of stock</Badge> : <Progress value={p.totalLength} max={p.minStock} tone={p.totalLength / p.minStock < 0.5 ? 'bad' : 'warn'} />}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.lowStockCount > data.lowStock.length && <div className="pagination"><span>Showing {data.lowStock.length} of {data.lowStockCount} low-stock products</span><Link to="/admin/inventory" className="btn btn-ghost btn-sm">Open inventory</Link></div>}
          </div>

          <div className="panel panel-flush">
            <div className="panel-head"><h2>Recent stock movements</h2><Link to="/admin/history" className="btn btn-ghost btn-sm">View all</Link></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>When</th><th>Type</th><th>Product</th><th>Roll</th><th className="num">Change</th></tr></thead>
                <tbody>
                  {data.recentMovements.map((t) => (
                    <tr key={t._id}>
                      <td>{fmtDateTime(t.createdAt)}</td>
                      <td><Badge tone={tone[t.type]}>{label[t.type]}</Badge></td>
                      <td>{t.product?.name}</td>
                      <td className="sku">{t.roll?.rollId}</td>
                      <td className="num" style={{ color: t.change < 0 ? 'var(--red)' : 'var(--green)', fontWeight: 600 }}>{t.change > 0 ? '+' : ''}{fmtMetres(t.change)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.recentMovements.length === 0 && <Empty>No movements recorded yet.</Empty>}
            </div>
          </div>
        </>
      )}
    </>
  );
}
