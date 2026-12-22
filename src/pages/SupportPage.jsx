import { useState } from "react";
import { Navigate } from "react-router-dom";
import { HelpCircle, MessageSquare, Send } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import {
  useCreateTicketMutation,
  useGetCurrentUserQuery,
  useGetMyOrdersQuery,
  useGetMyTicketsQuery,
  useReplyMyTicketMutation,
} from "../store/adminApi";

const SupportPage = () => {
  const { data: user, isLoading: checkingUser, error: userError } = useGetCurrentUserQuery();
  const { data: tickets = [], isLoading } = useGetMyTicketsQuery(undefined, { skip: !user });
  const { data: ordersData } = useGetMyOrdersQuery({ page: 1, limit: 20 }, { skip: !user });
  const [createTicket, { isLoading: creating }] = useCreateTicketMutation();
  const [replyTicket, { isLoading: replying }] = useReplyMyTicketMutation();

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("order");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});

  if (userError?.status === 401) {
    return <Navigate to="/login" replace state={{ message: "Sign in to access Customer Support." }} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTicket({ subject, category, orderId: orderId || undefined, message }).unwrap();
      toast.success("Support ticket submitted");
      setSubject("");
      setOrderId("");
      setMessage("");
    } catch (err) {
      toast.error(err?.data?.message || "Could not submit ticket");
    }
  };

  const handleReply = async (ticketId) => {
    const text = (replyDrafts[ticketId] || "").trim();
    if (!text) return;
    try {
      await replyTicket({ id: ticketId, message: text }).unwrap();
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      toast.success("Reply sent");
    } catch (err) {
      toast.error(err?.data?.message || "Could not send reply");
    }
  };

  return (
    <>
      <Header />
      <main className="support-page">
        <div className="content-wrap">
          <div className="page-heading">
            <p className="eyebrow"><HelpCircle size={13} /> Customer Support</p>
            <h1>How can we help?</h1>
            <p>Open a support request for orders, returns, payments, or sizing — our team replies directly here.</p>
          </div>

          {checkingUser ? (
            <p className="loading-state">Checking account…</p>
          ) : (
            <div className="support-grid">
              <section className="support-card">
                <h2>Create a support ticket</h2>
                <form className="management-form" onSubmit={handleSubmit}>
                  <div>
                    <label htmlFor="ticket-subject">Subject</label>
                    <input
                      id="ticket-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief summary of your issue"
                      required
                    />
                  </div>
                  <div className="management-form-grid">
                    <div>
                      <label htmlFor="ticket-category">Category</label>
                      <select id="ticket-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="order">Order issue</option>
                        <option value="shipping">Shipping &amp; delivery</option>
                        <option value="payment">Payment &amp; refund</option>
                        <option value="return">Return / exchange</option>
                        <option value="product">Product inquiry</option>
                        <option value="account">Account help</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="ticket-order">Related order (optional)</label>
                      <select id="ticket-order" value={orderId} onChange={(e) => setOrderId(e.target.value)}>
                        <option value="">None</option>
                        {(ordersData?.orders ?? []).map((o) => (
                          <option key={o._id} value={o._id}>
                            {o.orderNumber} ({o.status})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="ticket-message">Message</label>
                    <textarea
                      id="ticket-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details so we can resolve this quickly…"
                      required
                    />
                  </div>
                  <button type="submit" className="button-primary" disabled={creating}>
                    <Send size={15} /> {creating ? "Submitting…" : "Submit ticket"}
                  </button>
                </form>
              </section>

              <section className="support-card">
                <h2><MessageSquare size={17} /> Your tickets ({tickets.length})</h2>
                {isLoading ? (
                  <p className="loading-state">Loading tickets…</p>
                ) : tickets.length === 0 ? (
                  <p className="empty-state">You have no support tickets yet.</p>
                ) : (
                  <div className="ticket-list">
                    {tickets.map((t) => (
                      <article key={t._id} className="ticket-item">
                        <header>
                          <div>
                            <strong>{t.subject}</strong>
                            <small>{t.ticketNumber} · {t.category}</small>
                          </div>
                          <span className={`status-pill status-${t.status}`}>{t.status.replace("_", " ")}</span>
                        </header>
                        <p className="ticket-body">{t.message}</p>
                        {t.replies?.length > 0 && (
                          <div className="ticket-replies">
                            {t.replies.map((r, idx) => (
                              <div key={r._id || idx} className={`ticket-reply ${r.senderRole}`}>
                                <b>{r.senderRole === "admin" ? "Support Team" : "You"}</b>
                                <p>{r.message}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {t.status !== "closed" && (
                          <div className="ticket-reply-box">
                            <input
                              placeholder="Write a follow-up reply…"
                              value={replyDrafts[t._id] || ""}
                              onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))}
                            />
                            <button type="button" disabled={replying} onClick={() => handleReply(t._id)}>
                              Reply
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default SupportPage;
