import { useState } from "react";
import { Navigate } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../component/Header";
import Footer from "../component/Footer";
import ScrollProgressHUD from "../component/luxury/ScrollProgressHUD";
import { SplitText } from "../component/luxury/AnimatedText";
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
    return <Navigate to="/login" replace state={{ message: "Sign in to access Client Concierge." }} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTicket({ subject, category, orderId: orderId || undefined, message }).unwrap();
      toast.success("Client inquiry submitted");
      setSubject("");
      setOrderId("");
      setMessage("");
    } catch (err) {
      toast.error(err?.data?.message || "Could not submit inquiry");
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
      <ScrollProgressHUD />
      <main className="lux-inner-page">
        <div className="lux-section-wrap">
          <div className="lux-inner-heading">
            <span className="lux-eyebrow">CLIENT SERVICES</span>
            <SplitText text="Private Concierge" as="h1" trigger="mount" className="lux-shop-title" />
            <p className="lux-shop-lead">
              Direct assistance with sizing, orders, returns, and private acquisitions.
            </p>
          </div>

          {checkingUser ? (
            <p className="lux-loading-state">VERIFYING ACCOUNT…</p>
          ) : (
            <div className="lux-support-grid">
              <section className="lux-support-card">
                <h2>OPEN AN INQUIRY</h2>
                <form className="lux-auth-form" onSubmit={handleSubmit}>
                  <div className="lux-field">
                    <label htmlFor="ticket-subject">SUBJECT</label>
                    <input
                      id="ticket-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief summary of your inquiry"
                      required
                    />
                  </div>
                  <div className="lux-checkout-grid">
                    <div className="lux-field">
                      <label htmlFor="ticket-category">DEPARTMENT</label>
                      <select id="ticket-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="order">Order inquiry</option>
                        <option value="shipping">Shipping &amp; dispatch</option>
                        <option value="payment">Payment &amp; refund</option>
                        <option value="return">Return / exchange</option>
                        <option value="product">Garment &amp; sizing</option>
                        <option value="account">Account assistance</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="lux-field">
                      <label htmlFor="ticket-order">RELATED ORDER (OPTIONAL)</label>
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
                  <div className="lux-field">
                    <label htmlFor="ticket-message">MESSAGE</label>
                    <textarea
                      id="ticket-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details so our advisors can assist promptly…"
                      required
                    />
                  </div>
                  <button type="submit" className="lux-btn-dark" disabled={creating}>
                    <Send size={14} /> <span>{creating ? "SUBMITTING…" : "SUBMIT INQUIRY"}</span>
                  </button>
                </form>
              </section>

              <section className="lux-support-card">
                <h2>
                  <MessageSquare size={15} /> YOUR INQUIRIES ({tickets.length})
                </h2>
                {isLoading ? (
                  <p className="lux-loading-state">LOADING INQUIRIES…</p>
                ) : tickets.length === 0 ? (
                  <p className="lux-empty-state compact">You have no active inquiries.</p>
                ) : (
                  <div className="ticket-list">
                    {tickets.map((t) => (
                      <article key={t._id} className="ticket-item lux-ticket-item">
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
                                <b>{r.senderRole === "admin" ? "Client Advisor" : "You"}</b>
                                <p>{r.message}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {t.status !== "closed" && (
                          <div className="ticket-reply-box">
                            <input
                              placeholder="Write a follow-up note…"
                              value={replyDrafts[t._id] || ""}
                              onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))}
                            />
                            <button type="button" disabled={replying} onClick={() => handleReply(t._id)}>
                              SEND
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
