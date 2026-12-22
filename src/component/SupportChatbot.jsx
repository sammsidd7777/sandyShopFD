import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Headphones,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { imageUrl } from "../lib/api";
import {
  useEscalateChatbotMutation,
  useGetChatbotConfigQuery,
  useGetCurrentUserQuery,
  useSendChatbotMessageMutation,
} from "../store/adminApi";

const money = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v ?? 0);

const SupportChatbot = () => {
  const { data: configData } = useGetChatbotConfigQuery();
  const { data: user } = useGetCurrentUserQuery();
  const [sendMessage, { isLoading: thinking }] = useSendChatbotMessageMutation();
  const [escalate, { isLoading: escalating }] = useEscalateChatbotMutation();

  const config = configData?.config;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content:
            config?.welcomeMessage ||
            "Welcome to SANDY Atelier Concierge. Ask about sizing, seasonal silhouettes, delivery, or your orders.",
        },
      ]);
    }
  }, [config, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking, open]);

  if (config && config.enabled === false) return null;

  const handleSend = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || thinking) return;
    setErrorMsg("");
    const nextHistory = [...messages, { role: "user", content: text }];
    setMessages(nextHistory);
    if (!textOverride) setInput("");

    try {
      const res = await sendMessage({
        message: text,
        history: messages.map(({ role, content }) => ({ role, content })),
      }).unwrap();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply,
          products: res.recommendedProducts || [],
          suggestHumanSupport: res.suggestHumanSupport,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err?.data?.message || "The Atelier Concierge is currently offline. Reach Client Services below."
      );
    }
  };

  const handleEscalate = async () => {
    if (!user) {
      toast("Sign in to open a private client service ticket");
      return;
    }
    const transcript = messages
      .map((m) => `${m.role === "user" ? "Client" : "Concierge"}: ${m.content}`)
      .join("\n");
    try {
      const res = await escalate({
        subject: "Escalation from Atelier Concierge",
        transcript,
      }).unwrap();
      toast.success(`Ticket ${res.ticket?.ticketNumber || ""} created.`);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Connected to our client advisors (Ticket ${res.ticket?.ticketNumber || ""}). Follow updates anytime in Client Concierge.`,
        },
      ]);
    } catch (err) {
      toast.error(err?.data?.message || "Could not create support ticket");
    }
  };

  return (
    <div className="chatbot-root lux-chatbot-root">
      <AnimatePresence>
        {open && (
          <motion.section
            className="chatbot-window lux-chatbot-window"
            role="dialog"
            aria-label={config?.botName || "SANDY Atelier Concierge"}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="chatbot-header lux-chatbot-header">
              <div className="chatbot-header-id">
                <span className="chatbot-avatar"><Sparkles size={14} strokeWidth={1.5} /></span>
                <div>
                  <strong>{config?.botName || "SANDY CONCIERGE"}</strong>
                  <small>Private Styling &amp; Client Advisor</small>
                </div>
              </div>
              <button type="button" className="chatbot-close" onClick={() => setOpen(false)} aria-label="Close concierge">
                <X size={16} strokeWidth={1.5} />
              </button>
            </header>

            <div className="chatbot-messages" ref={scrollRef}>
              {messages.map((msg, idx) => (
                <div key={idx} className={`chatbot-bubble ${msg.role}`}>
                  <p>{msg.content}</p>
                  {msg.products?.length > 0 && (
                    <div className="chatbot-products">
                      {msg.products.map((p) => (
                        <Link
                          key={p._id}
                          to={`/productDetail/${p._id}`}
                          className="chatbot-product-chip"
                          onClick={() => setOpen(false)}
                        >
                          {p.productImg && <img src={imageUrl(p.productImg)} alt={p.productName} />}
                          <div>
                            <b>{p.productName}</b>
                            <span>{money(p.discountedPrice || p.productPrice)}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {msg.suggestHumanSupport && (
                    <button
                      type="button"
                      className="chatbot-escalate-inline"
                      onClick={handleEscalate}
                      disabled={escalating}
                    >
                      <Headphones size={12} /> Connect to Advisor
                    </button>
                  )}
                </div>
              ))}

              {thinking && (
                <div className="chatbot-bubble assistant chatbot-typing" aria-live="polite">
                  <span /><span /><span />
                </div>
              )}

              {errorMsg && (
                <div className="chatbot-error-box" role="alert">
                  <p>{errorMsg}</p>
                  <div className="chatbot-error-actions">
                    {user ? (
                      <button type="button" onClick={handleEscalate} disabled={escalating}>
                        <Headphones size={12} /> Contact Client Services
                      </button>
                    ) : (
                      <Link to="/support" onClick={() => setOpen(false)}>Open Client Services</Link>
                    )}
                  </div>
                </div>
              )}

              {messages.length <= 1 && config?.quickPrompts?.length > 0 && (
                <div className="chatbot-quick-prompts">
                  {config.quickPrompts.map((prompt, idx) => (
                    <button key={idx} type="button" onClick={() => handleSend(prompt)}>
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              className="chatbot-input-bar"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Inquire about styling, sizing or orders…"
                aria-label="Message Atelier Concierge"
              />
              <button type="submit" disabled={thinking || !input.trim()} aria-label="Send message">
                <Send size={14} strokeWidth={1.5} />
              </button>
            </form>

            <footer className="chatbot-footer">
              <span>Private Client Services</span>
              {user ? (
                <button type="button" onClick={handleEscalate} disabled={escalating}>
                  <Headphones size={12} /> {escalating ? "Connecting…" : "Speak with Advisor"}
                </button>
              ) : (
                <Link to="/support" onClick={() => setOpen(false)}>Help Center</Link>
              )}
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="lux-chatbot-fab"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Concierge" : "Open Atelier Concierge"}
      >
        {open ? <X size={16} strokeWidth={1.5} /> : <MessageSquare size={16} strokeWidth={1.5} />}
        <span>{open ? "CLOSE" : "CONCIERGE"}</span>
      </motion.button>
    </div>
  );
};

export default SupportChatbot;
