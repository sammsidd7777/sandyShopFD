import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Headphones,
  MessageCircle,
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
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v ?? 0);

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
    if (config?.welcomeMessage && messages.length === 0) {
      setMessages([{ role: "assistant", content: config.welcomeMessage }]);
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
        err?.data?.message || "The AI Concierge is temporarily unavailable. You can reach Human Support below."
      );
    }
  };

  const handleEscalate = async () => {
    if (!user) {
      toast("Sign in to open a live support ticket", { icon: "🔒" });
      return;
    }
    const transcript = messages
      .map((m) => `${m.role === "user" ? "Customer" : "Concierge"}: ${m.content}`)
      .join("\n");
    try {
      const res = await escalate({
        subject: "Escalation from AI Store Concierge",
        transcript,
      }).unwrap();
      toast.success(`Ticket ${res.ticket?.ticketNumber || ""} created! Human support will reply shortly.`);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `I've connected you to our human support team (Ticket ${res.ticket?.ticketNumber || ""}). You can follow replies anytime on your Support page.`,
        },
      ]);
    } catch (err) {
      toast.error(err?.data?.message || "Could not create support ticket");
    }
  };

  return (
    <div className="chatbot-root">
      <AnimatePresence>
        {open && (
          <motion.section
            className="chatbot-window"
            role="dialog"
            aria-label={config?.botName || "AI Store Concierge"}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <header className="chatbot-header">
              <div className="chatbot-header-id">
                <span className="chatbot-avatar"><Sparkles size={15} /></span>
                <div>
                  <strong>{config?.botName || "Sandy Concierge"}</strong>
                  <small>AI Shopping &amp; Order Assistant</small>
                </div>
              </div>
              <button type="button" className="chatbot-close" onClick={() => setOpen(false)} aria-label="Close chat">
                <X size={17} />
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
                    <button type="button" className="chatbot-escalate-inline" onClick={handleEscalate} disabled={escalating}>
                      <Headphones size={13} /> Connect to Human Support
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
                        <Headphones size={13} /> Escalate to Human Support
                      </button>
                    ) : (
                      <Link to="/support" onClick={() => setOpen(false)}>Open Support Page</Link>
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
                placeholder="Ask about products, orders, shipping…"
                aria-label="Message AI Concierge"
              />
              <button type="submit" disabled={thinking || !input.trim()} aria-label="Send message">
                <Send size={15} />
              </button>
            </form>

            <footer className="chatbot-footer">
              <span>Need a person?</span>
              {user ? (
                <button type="button" onClick={handleEscalate} disabled={escalating}>
                  <Headphones size={12} /> {escalating ? "Connecting…" : "Human Support"}
                </button>
              ) : (
                <Link to="/support" onClick={() => setOpen(false)}>Visit Help Center</Link>
              )}
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="chatbot-fab"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close AI Concierge" : "Open AI Concierge"}
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span>{open ? "Close" : "Concierge"}</span>
      </motion.button>
    </div>
  );
};

export default SupportChatbot;
