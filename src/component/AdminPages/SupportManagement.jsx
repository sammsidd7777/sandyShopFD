import { useState } from "react";
import { BellRing, Headphones, Send } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import {
  useBroadcastNotificationMutation,
  useGetAdminTicketsQuery,
  useUpdateAdminTicketMutation,
} from "../../store/adminApi";

const SupportManagement = () => {
  const [statusFilter, setStatusFilter] = useState("");
  const { data: tickets = [], isLoading } = useGetAdminTicketsQuery(statusFilter ? { status: statusFilter } : {});
  const [updateTicket, { isLoading: savingTicket }] = useUpdateAdminTicketMutation();
  const [broadcast, { isLoading: broadcasting }] = useBroadcastNotificationMutation();

  const [replyDrafts, setReplyDrafts] = useState({});
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [broadcastLink, setBroadcastLink] = useState("/shop");

  const handleTicketUpdate = async (ticketId, updates) => {
    try {
      await updateTicket({ id: ticketId, ...updates }).unwrap();
      if (updates.reply) {
        setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      }
      toast.success("Ticket updated");
    } catch (err) {
      toast.error(err?.data?.message || "Could not update ticket");
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await broadcast({ title: broadcastTitle, message: broadcastMsg, link: broadcastLink }).unwrap();
      toast.success(res.message || "Broadcast sent to customers");
      setBroadcastTitle("");
      setBroadcastMsg("");
    } catch (err) {
      toast.error(err?.data?.message || "Could not send broadcast");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><Headphones size={13} /> CRM &amp; Communication</p>
            <h1>Customer Support &amp; Notifications</h1>
            <p className="admin-subtitle">Respond to customer inquiries and broadcast storewide alerts.</p>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-control">
            <option value="">All ticket statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="admin-split-grid">
          <section className="management-panel">
            <h2>Support desk ({tickets.length})</h2>
            {isLoading ? (
              <p className="loading-state">Loading tickets…</p>
            ) : tickets.length === 0 ? (
              <p className="empty-state">No support tickets found.</p>
            ) : (
              <div className="ticket-list">
                {tickets.map((t) => (
                  <article key={t._id} className="ticket-item">
                    <header>
                      <div>
                        <strong>{t.subject}</strong>
                        <small>
                          {t.ticketNumber} · {t.userId?.name || "Customer"} ({t.userId?.email}) · {t.category}
                        </small>
                      </div>
                      <select
                        value={t.status}
                        onChange={(e) => handleTicketUpdate(t._id, { status: e.target.value })}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </header>
                    <p className="ticket-body">{t.message}</p>
                    {t.replies?.length > 0 && (
                      <div className="ticket-replies">
                        {t.replies.map((r, i) => (
                          <div key={r._id || i} className={`ticket-reply ${r.senderRole}`}>
                            <b>{r.senderRole === "admin" ? "Admin" : "Customer"}</b>
                            <p>{r.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="ticket-reply-box">
                      <input
                        placeholder="Send an admin reply (also notifies customer)…"
                        value={replyDrafts[t._id] || ""}
                        onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))}
                      />
                      <button
                        type="button"
                        disabled={savingTicket}
                        onClick={() => handleTicketUpdate(t._id, { reply: replyDrafts[t._id], status: "in_progress" })}
                      >
                        Reply
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="management-panel">
            <h2><BellRing size={16} /> Broadcast Customer Notification</h2>
            <p className="admin-subtitle">Send an instant in-app alert to every registered customer.</p>
            <form className="management-form" onSubmit={handleBroadcast}>
              <div>
                <label htmlFor="bc-title">Notification title</label>
                <input id="bc-title" value={broadcastTitle} onChange={(e) => setBroadcastTitle(e.target.value)} required placeholder="Weekend Flash Drop is Live!" />
              </div>
              <div>
                <label htmlFor="bc-msg">Message</label>
                <textarea id="bc-msg" rows={3} value={broadcastMsg} onChange={(e) => setBroadcastMsg(e.target.value)} required placeholder="Use code WELCOME15 for 15% off across all moods." />
              </div>
              <div>
                <label htmlFor="bc-link">Destination link</label>
                <input id="bc-link" value={broadcastLink} onChange={(e) => setBroadcastLink(e.target.value)} />
              </div>
              <button type="submit" className="button-primary" disabled={broadcasting}>
                <Send size={15} /> {broadcasting ? "Sending…" : "Send broadcast"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};

export default SupportManagement;
