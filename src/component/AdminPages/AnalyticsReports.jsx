import { useState } from "react";
import { BarChart3, Download } from "lucide-react";
import AdminPlane from "./AdminPlane";
import { useGetAnalyticsQuery } from "../../store/adminApi";

const money = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v ?? 0);

const AnalyticsReports = () => {
  const [days, setDays] = useState(30);
  const { data, isLoading, error } = useGetAnalyticsQuery(days);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ["Date", "Orders", "Gross Revenue (INR)", "Paid Revenue (INR)"],
      ...(data.revenueByDay || []).map((r) => [r.date, r.orders, r.revenue, r.paidRevenue]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sandy-store-analytics-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><BarChart3 size={13} /> Intelligence</p>
            <h1>Analytics &amp; Reports</h1>
            <p className="admin-subtitle">Revenue performance, category breakdown, payment mix, and top customers.</p>
          </div>
          <div className="admin-inline-actions">
            <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="select-control">
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last 12 months</option>
            </select>
            <button type="button" className="button-primary" onClick={exportCsv} disabled={!data}>
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        {error && <p className="error-state">{error?.data?.message || "Analytics unavailable."}</p>}
        {isLoading ? (
          <p className="loading-state">Calculating store metrics…</p>
        ) : data ? (
          <>
            <section className="inventory-summary-grid">
              <article><span>Gross revenue ({days}d)</span><strong>{money(data.summary?.grossRevenue)}</strong></article>
              <article><span>Total orders</span><strong>{data.summary?.totalOrders ?? 0}</strong></article>
              <article><span>Average order value</span><strong>{money(data.summary?.avgOrderValue)}</strong></article>
              <article><span>Discounts / Refunds</span><strong>{money(data.summary?.totalDiscount)} / {money(data.summary?.totalRefunds)}</strong></article>
            </section>

            <div className="admin-split-grid">
              <section className="management-panel">
                <h2>Revenue by category</h2>
                {(data.categoryBreakdown || []).length === 0 ? (
                  <p className="empty-state">No category sales yet.</p>
                ) : (
                  <div className="admin-list-stack">
                    {data.categoryBreakdown.map((row) => (
                      <div key={row.category} className="admin-entity-row">
                        <div>
                          <strong>{row.category}</strong>
                          <small>{row.units} units sold</small>
                        </div>
                        <strong>{money(row.revenue)}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="management-panel">
                <h2>Payment methods &amp; Top customers</h2>
                <div className="admin-list-stack" style={{ marginBottom: 20 }}>
                  {(data.paymentBreakdown || []).map((p) => (
                    <div key={p.method} className="admin-entity-row">
                      <span><b>{String(p.method).toUpperCase()}</b> · {p.count} orders</span>
                      <strong>{money(p.total)}</strong>
                    </div>
                  ))}
                </div>
                <h3>Top customers</h3>
                <div className="admin-list-stack">
                  {(data.topCustomers || []).map((c) => (
                    <div key={c.customerId} className="admin-entity-row">
                      <div>
                        <strong>{c.name}</strong>
                        <small>{c.email} · {c.orders} orders</small>
                      </div>
                      <strong>{money(c.spent)}</strong>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
};

export default AnalyticsReports;
