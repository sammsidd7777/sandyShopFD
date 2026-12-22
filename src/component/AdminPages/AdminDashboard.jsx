/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Users,
  X,
} from "lucide-react";
import AdminPlane from "./AdminPlane";
import { useGetCurrentUserQuery, useGetDashboardQuery } from "../../store/adminApi";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-IN");
const formatPrice = (value) => currency.format(value ?? 0);
const formatDate = (value, options = { day: "numeric", month: "short" }) =>
  value ? new Intl.DateTimeFormat("en-IN", options).format(new Date(value)) : "—";

const EmptyState = ({ children }) => <p className="dashboard-empty">{children}</p>;

const Panel = ({ title, subtitle, action, id, children, className = "" }) => (
  <section className={`dashboard-panel ${className}`} id={id}>
    <div className="dashboard-panel-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

const Growth = ({ growth }) => {
  if (!growth || (growth.changePercent === null && !growth.isNew)) {
    return <span className="metric-change neutral">No prior-period data</span>;
  }
  if (growth.isNew) return <span className="metric-change positive">New activity this period</span>;
  const positive = growth.changePercent >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`metric-change ${positive ? "positive" : "negative"}`}>
      <Icon size={14} aria-hidden="true" />
      {Math.abs(growth.changePercent)}% vs previous 30 days
    </span>
  );
};

const MetricCard = ({ label, value, live, demo, growth, icon: Icon, delay = 0 }) => (
  <motion.article
    className="dashboard-metric"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
  >
    <div className="metric-topline">
      <span>{label}</span>
      <span className="metric-icon"><Icon size={17} strokeWidth={1.7} aria-hidden="true" /></span>
    </div>
    <strong className="metric-value">{value}</strong>
    <Growth growth={growth} />
    <div className="metric-split">
      <span><i className="dataset-dot live" />Live <b>{live}</b></span>
      <span><i className="dataset-dot demo" />Demo <b>{demo}</b></span>
    </div>
  </motion.article>
);

const getSalesDays = (salesSeries, dataset) => {
  const today = new Date();
  const lastDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const firstDate = new Date(lastDate);
  firstDate.setUTCDate(firstDate.getUTCDate() - 29);
  const byDate = new Map();
  for (const row of salesSeries ?? []) {
    const item = byDate.get(row.date) ?? { live: 0, demo: 0, orders: 0 };
    const key = row.isDemo ? "demo" : "live";
    item[key] += row.revenue;
    item.orders += row.orders;
    byDate.set(row.date, item);
  }
  return Array.from({ length: 30 }, (_, index) => {
    const day = new Date(firstDate);
    day.setUTCDate(day.getUTCDate() + index);
    const key = day.toISOString().slice(0, 10);
    const entry = byDate.get(key) ?? { live: 0, demo: 0, orders: 0 };
    return {
      date: key,
      live: entry.live,
      demo: entry.demo,
      orders: entry.orders,
      value: dataset === "all" ? entry.live + entry.demo : entry[dataset],
    };
  });
};

const SalesChart = ({ dashboard }) => {
  const [dataset, setDataset] = useState("all");
  const salesSeries = dashboard.salesSeries;
  const days = useMemo(() => getSalesDays(salesSeries, dataset), [salesSeries, dataset]);
  const max = Math.max(...days.map((day) => day.value), 1);
  const points = days.map((day, index) => {
    const x = (index / (days.length - 1)) * 780 + 10;
    const y = 206 - (day.value / max) * 178;
    return `${x},${y}`;
  }).join(" ");
  const total = days.reduce((sum, day) => sum + day.value, 0);
  const totalOrders = days.reduce((sum, day) => sum + day.orders, 0);
  const filterOptions = [
    ["all", "All data"],
    ["live", "Live"],
    ["demo", "Demo"],
  ];

  return (
    <Panel
      title="Sales performance"
      subtitle="Daily paid revenue · last 30 days"
      id="sales-analytics"
      action={
        <div className="dashboard-segmented" aria-label="Select sales dataset">
          {filterOptions.map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={dataset === value ? "selected" : ""}
              aria-pressed={dataset === value}
              onClick={() => setDataset(value)}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className="sales-chart-summary">
        <strong>{formatPrice(total)}</strong>
        <span>{number.format(totalOrders)} orders in period</span>
      </div>
      {totalOrders === 0 ? (
        <EmptyState>No sales activity in this period yet.</EmptyState>
      ) : (
        <>
          <div className="sales-chart-wrap">
            <svg className="sales-chart" viewBox="0 0 800 230" role="img" aria-label="Daily paid revenue line chart">
              {[28, 72, 117, 161, 206].map((y) => (
                <line key={y} x1="10" x2="790" y1={y} y2={y} className="chart-grid-line" />
              ))}
              <polyline points={points} className={`chart-line chart-${dataset}`} />
              {days.map((day, index) => {
                if (!day.value) return null;
                const x = (index / (days.length - 1)) * 780 + 10;
                const y = 206 - (day.value / max) * 178;
                return (
                  <circle key={day.date} cx={x} cy={y} r="3.5" className={`chart-point chart-${dataset}`}>
                    <title>{`${day.date}: ${formatPrice(day.value)}`}</title>
                  </circle>
                );
              })}
            </svg>
          </div>
          <div className="sales-chart-dates">
            <span>{formatDate(days[0]?.date, { day: "numeric", month: "short" })}</span>
            <span>{formatDate(days[14]?.date, { day: "numeric", month: "short" })}</span>
            <span>{formatDate(days[29]?.date, { day: "numeric", month: "short" })}</span>
          </div>
        </>
      )}
      <div className="chart-legend">
        <span><i className="dataset-dot live" />Live data</span>
        <span><i className="dataset-dot demo" />Demo data</span>
      </div>
    </Panel>
  );
};

const StatusDistribution = ({ dashboard }) => {
  const rows = dashboard.orderStatusDistribution ?? [];
  const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  const totals = Object.fromEntries(statuses.map((status) => {
    const group = rows.filter((entry) => entry.status === status);
    return [status, {
      live: group.filter((entry) => !entry.isDemo).reduce((sum, entry) => sum + entry.count, 0),
      demo: group.filter((entry) => entry.isDemo).reduce((sum, entry) => sum + entry.count, 0),
    }];
  }));
  const max = Math.max(...Object.values(totals).map((entry) => entry.live + entry.demo), 1);
  return (
    <Panel title="Order status" subtitle="Live and demo orders shown separately">
      {dashboard.orders.total === 0 ? <EmptyState>No orders to distribute yet.</EmptyState> : (
        <div className="status-list">
          {statuses.map((status) => {
            const values = totals[status];
            const total = values.live + values.demo;
            return (
              <div className="status-row" key={status}>
                <div className="status-row-label"><span>{status}</span><b>{number.format(total)}</b></div>
                <div className="status-bar" aria-label={`${status}: ${values.live} live, ${values.demo} demo`}>
                  <i className="status-live" style={{ width: `${(values.live / max) * 100}%` }} />
                  <i className="status-demo" style={{ width: `${(values.demo / max) * 100}%` }} />
                </div>
              </div>
            );
          })}
          <div className="chart-legend">
            <span><i className="dataset-dot live" />Live</span>
            <span><i className="dataset-dot demo" />Demo</span>
          </div>
        </div>
      )}
    </Panel>
  );
};

const AdminDashboard = () => {
  const { data: dashboard, error, isLoading, isFetching, refetch } = useGetDashboardQuery();
  const { data: user } = useGetCurrentUserQuery();
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const normalizedSearch = search.trim().toLowerCase();
  const visibleOrders = useMemo(
    () => (dashboard?.recentOrders ?? []).filter((order) =>
      `${order.orderNumber} ${order.customerId?.name ?? ""}`.toLowerCase().includes(normalizedSearch)),
    [dashboard?.recentOrders, normalizedSearch]
  );
  const visibleProducts = useMemo(
    () => (dashboard?.topProducts ?? []).filter((product) =>
      `${product.productName ?? ""}`.toLowerCase().includes(normalizedSearch)),
    [dashboard?.topProducts, normalizedSearch]
  );
  const visibleCustomers = useMemo(
    () => (dashboard?.latestCustomers ?? []).filter((customer) =>
      `${customer.name} ${customer.email}`.toLowerCase().includes(normalizedSearch)),
    [dashboard?.latestCustomers, normalizedSearch]
  );
  const notificationCount = dashboard?.lowStockProducts?.length ?? 0;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "Admin";
  const metricCards = dashboard ? [
    { label: "Revenue", value: formatPrice(dashboard.paidRevenue.total), live: formatPrice(dashboard.paidRevenue.live), demo: formatPrice(dashboard.paidRevenue.demo), growth: dashboard.paidRevenue.growth, icon: CircleDollarSign },
    { label: "Orders", value: number.format(dashboard.orders.total), live: number.format(dashboard.orders.live), demo: number.format(dashboard.orders.demo), growth: dashboard.orders.growth, icon: ShoppingBag },
    { label: "Customers", value: number.format(dashboard.customers.total), live: number.format(dashboard.customers.live), demo: number.format(dashboard.customers.demo), growth: dashboard.customers.growth, icon: Users },
    { label: "Products", value: number.format(dashboard.products.total), live: number.format(dashboard.products.live), demo: number.format(dashboard.products.demo), growth: dashboard.products.growth, icon: Package },
  ] : [];

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard">
        <header className="dashboard-header">
          <div className="dashboard-heading">
            <p className="eyebrow">Store operations</p>
            <h1>Good day, {firstName}</h1>
            <p className="dashboard-date">{formatDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <div className="dashboard-header-actions">
            <label className="dashboard-search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Search dashboard data</span>
              <input
                type="search"
                placeholder="Search orders, products, customers"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>}
            </label>
            <div className="dashboard-header-menu">
              <button
                className="dashboard-icon-button"
                type="button"
                aria-label={`Low stock notifications${notificationCount ? `, ${notificationCount} alerts` : ""}`}
                aria-expanded={showNotifications}
                onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
              >
                <Bell size={18} />
                {notificationCount > 0 && <i className="notification-dot" />}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <motion.div className="dashboard-popover" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 7 }}>
                    <strong>Inventory alerts</strong>
                    <p>{notificationCount ? `${notificationCount} product${notificationCount === 1 ? "" : "s"} running low` : "No low-stock alerts right now."}</p>
                    {dashboard?.lowStockProducts?.slice(0, 3).map((product) => (
                      <span key={product._id}>{product.productName} · {product.stockQuantity} left</span>
                    ))}
                    <a href="#inventory-alerts" onClick={() => setShowNotifications(false)}>View inventory <ArrowRight size={14} /></a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="dashboard-header-menu">
              <button
                type="button"
                className="dashboard-profile-button"
                aria-expanded={showProfile}
                onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
              >
                <span className="profile-avatar">{firstName.slice(0, 1).toUpperCase()}</span>
                <span className="profile-copy"><b>{user?.name || "Administrator"}</b><small>Store administrator</small></span>
              </button>
              <AnimatePresence>
                {showProfile && (
                  <motion.div className="dashboard-popover profile-popover" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 7 }}>
                    <strong>{user?.email || "Signed in"}</strong>
                    <Link to="/userdetail">Account &amp; password <ArrowRight size={14} /></Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {error && !dashboard && (
          <div className="dashboard-error" role="alert">
            <div><strong>Dashboard data is unavailable.</strong><span>{error?.data?.message || error?.message || "Check your connection and try again."}</span></div>
            <button type="button" onClick={() => refetch()}><RefreshCw size={15} /> Retry</button>
          </div>
        )}
        {isLoading && !dashboard && <div className="dashboard-loading" role="status"><span className="loading-spinner" /> Loading live store data…</div>}
        {dashboard && (
          <>
            <div className="dashboard-toolbar">
              <div><span className="live-indicator" />Connected to store data <span className="dashboard-update-note">{isFetching ? "Updating…" : "Demo records are labeled separately"}</span></div>
              <button type="button" className="dashboard-refresh" onClick={() => refetch()} disabled={isFetching}>
                <RefreshCw size={15} className={isFetching ? "spin" : ""} /> Refresh
              </button>
            </div>

            <section className="dashboard-metrics" aria-label="Store metrics">
              {metricCards.map((card, index) => <MetricCard key={card.label} {...card} delay={index * 0.05} />)}
            </section>

            <nav className="admin-quick-strip" aria-label="Quick admin actions">
              <Link to="/admin/add/product" className="admin-quick-card">
                <span>01 / CATALOG</span>
                <strong>Add Product</strong>
              </Link>
              <Link to="/admin/orders" className="admin-quick-card">
                <span>02 / FULFILLMENT</span>
                <strong>Orders</strong>
              </Link>
              <Link to="/admin/inventory" className="admin-quick-card">
                <span>03 / STOCK</span>
                <strong>Inventory</strong>
              </Link>
              <Link to="/admin/analytics" className="admin-quick-card">
                <span>04 / INSIGHTS</span>
                <strong>Analytics</strong>
              </Link>
              <Link to="/try-on" className="admin-quick-card">
                <span>05 / STUDIO</span>
                <strong>AI Try-On</strong>
              </Link>
              <Link to="/admin/settings" className="admin-quick-card">
                <span>06 / HOUSE</span>
                <strong>Settings</strong>
              </Link>
            </nav>

            <div className="dashboard-main-grid">
              <SalesChart dashboard={dashboard} />
              <StatusDistribution dashboard={dashboard} />
            </div>

            <div className="dashboard-main-grid dashboard-main-grid-wide">
              <Panel
                title="Recent orders"
                subtitle="Latest activity across live and demo orders"
                id="recent-orders"
                action={<Link className="panel-link" to="/admin/orders">View all <ArrowRight size={14} /></Link>}
                className="orders-panel"
              >
                {visibleOrders.length === 0 ? <EmptyState>{search ? "No matching orders found." : "No orders have been placed yet."}</EmptyState> : (
                  <div className="dashboard-table-scroll">
                    <table className="dashboard-table">
                      <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th>Total</th><th>Source</th></tr></thead>
                      <tbody>
                        {visibleOrders.map((order) => (
                          <tr key={order._id}>
                            <td className="table-primary">{order.orderNumber}</td>
                            <td>{order.customerId?.name ?? "Customer unavailable"}</td>
                            <td>{formatDate(order.createdAt)}</td>
                            <td><span className={`order-status-pill status-${order.status}`}>{order.status}</span></td>
                            <td>{formatPrice(order.total)}</td>
                            <td><span className={`source-pill ${order.isDemo ? "source-demo" : "source-live"}`}>{order.isDemo ? "Demo" : "Live"}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Panel>
              <Panel title="Top-selling products" subtitle="By units sold · paid orders only">
                {visibleProducts.length === 0 ? <EmptyState>{search ? "No matching products found." : "Product sales will appear here."}</EmptyState> : (
                  <div className="top-products-list">
                    {visibleProducts.map((product, index) => (
                      <div className="top-product-row" key={`${product.productId}-${product.isDemo}`}>
                        <span className="product-rank">{String(index + 1).padStart(2, "0")}</span>
                        <span className="product-initial">{product.productName?.slice(0, 1).toUpperCase()}</span>
                        <span className="top-product-copy"><b>{product.productName}</b><small>{number.format(product.quantity)} sold · {formatPrice(product.revenue)}</small></span>
                        <span className={`source-pill ${product.isDemo ? "source-demo" : "source-live"}`}>{product.isDemo ? "Demo" : "Live"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            <div className="dashboard-main-grid dashboard-main-grid-wide">
              <Panel title="Latest customers" subtitle="Recently registered customer accounts" id="customer-activity">
                {visibleCustomers.length === 0 ? <EmptyState>{search ? "No matching customers found." : "New customer registrations will appear here."}</EmptyState> : (
                  <div className="customer-list">
                    {visibleCustomers.map((customer) => (
                      <div className="customer-row" key={customer._id}>
                        <span className="customer-avatar">{customer.name?.slice(0, 1).toUpperCase() || "?"}</span>
                        <span className="customer-copy"><b>{customer.name}</b><small>{customer.email}</small></span>
                        <span className={`source-pill ${customer.isDemo ? "source-demo" : "source-live"}`}>{customer.isDemo ? "Demo" : "Live"}</span>
                        <time>{formatDate(customer.createdAt)}</time>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
              <Panel title="Inventory alerts" subtitle="Products with five or fewer units" id="inventory-alerts" action={<span className="inventory-count">{dashboard.lowStockProducts.length} alerts</span>}>
                {dashboard.lowStockProducts.length === 0 ? <EmptyState>Inventory levels look healthy.</EmptyState> : (
                  <div className="inventory-list">
                    {dashboard.lowStockProducts.map((product) => (
                      <div className="inventory-row" key={product._id}>
                        <span className="inventory-product-icon"><Boxes size={17} /></span>
                        <span className="inventory-copy"><b>{product.productName}</b><small>{product.sku || product.productCategory || "Uncategorized"}</small></span>
                        <span className={`stock-count ${product.stockQuantity === 0 ? "out-of-stock" : ""}`}>{product.stockQuantity}<small>left</small></span>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            <div className="dashboard-main-grid dashboard-main-grid-wide">
              <Panel title="Recent admin activity" subtitle="Latest account and store management events">
                {dashboard.recentActivity.length === 0 ? <EmptyState>No administrative activity recorded yet.</EmptyState> : (
                  <div className="activity-list">
                    {dashboard.recentActivity.map((activity) => (
                      <div className="activity-row" key={activity._id}>
                        <span className="activity-mark"><ClipboardList size={15} /></span>
                        <span className="activity-copy"><b>{activity.summary}</b><small>{activity.actorId?.name || activity.actorId?.email || "Administrator"} · {activity.action}</small></span>
                        <time>{formatDate(activity.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
              <Panel title="Latest reviews" subtitle="Approved customer reviews" id="latest-reviews" action={<span className="inventory-count">{dashboard.reviews.total} total</span>}>
                {dashboard.latestReviews.length === 0 ? <EmptyState>No approved reviews yet.</EmptyState> : (
                  <div className="review-list">
                    {dashboard.latestReviews.map((review) => (
                      <article className="review-row" key={review._id}>
                        <div className="review-topline"><b>{review.productId?.productName || "Product"}</b><span><Star size={13} fill="currentColor" /> {review.rating}</span></div>
                        <p>{review.comment}</p>
                        <small>{review.customerId?.name || "Customer"} · {review.isDemo ? "Demo" : "Live"} · {formatDate(review.createdAt)}</small>
                      </article>
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            <div className="dashboard-main-grid dashboard-main-grid-wide">
              <Panel title="Categories" subtitle="Active catalog categories" id="catalog-categories" action={<span className="inventory-count">{dashboard.categories.active} active</span>}>
                {dashboard.activeCategories.length === 0 ? <EmptyState>No active categories found.</EmptyState> : (
                  <div className="category-chip-list">
                    {dashboard.activeCategories.map((category) => (
                      <span className="category-chip" key={category._id}>{category.name}<small className={category.isDemo ? "source-demo" : "source-live"}>{category.isDemo ? "Demo" : "Live"}</small></span>
                    ))}
                  </div>
                )}
              </Panel>
              <Panel title="Offers & homepage" subtitle="Active coupons and promotional banners" id="promotions">
                <div className="promotion-columns">
                  <div>
                    <h3>Coupons</h3>
                    {dashboard.featuredCoupons.length === 0 ? <EmptyState>No active coupons.</EmptyState> : dashboard.featuredCoupons.map((coupon) => (
                      <div className="promotion-row" key={coupon._id}><b>{coupon.code}</b><span>{coupon.description || "Active offer"}</span><small className={coupon.isDemo ? "source-demo" : "source-live"}>{coupon.isDemo ? "Demo" : "Live"}</small></div>
                    ))}
                  </div>
                  <div>
                    <h3>Promotional banners</h3>
                    {dashboard.activeBanners.length === 0 ? <EmptyState>No active banners.</EmptyState> : dashboard.activeBanners.map((banner) => (
                      <div className="promotion-row" key={banner._id}><b>{banner.title}</b><span>{banner.subtitle || "Homepage promotion"}</span><small className={banner.isDemo ? "source-demo" : "source-live"}>{banner.isDemo ? "Demo" : "Live"}</small></div>
                    ))}
                  </div>
                </div>
              </Panel>
            </div>
            <div className="dashboard-footer-note" id="dashboard-settings">
              <span>Live store records and demo content are kept separate throughout this dashboard.</span>
              <span>Last refreshed {formatDate(new Date(), { hour: "2-digit", minute: "2-digit" })}</span>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
