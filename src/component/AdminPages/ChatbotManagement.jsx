import { useEffect, useState } from "react";
import { Bot, CheckCircle2, Plus, Save, Trash2, TriangleAlert } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import {
  useGetAdminChatbotConfigQuery,
  useUpdateAdminChatbotConfigMutation,
} from "../../store/adminApi";

const ChatbotManagement = () => {
  const { data, isLoading } = useGetAdminChatbotConfigQuery();
  const [updateConfig, { isLoading: saving }] = useUpdateAdminChatbotConfigMutation();

  const [enabled, setEnabled] = useState(true);
  const [botName, setBotName] = useState("Sandy Concierge");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [quickPromptsText, setQuickPromptsText] = useState("");
  const [faqs, setFaqs] = useState([]);
  const [newFaq, setNewFaq] = useState({ question: "", answer: "", category: "general" });

  useEffect(() => {
    if (data?.config) {
      setEnabled(data.config.enabled !== false);
      setBotName(data.config.botName || "Sandy Concierge");
      setWelcomeMessage(data.config.welcomeMessage || "");
      setSystemPrompt(data.config.systemPrompt || "");
      setQuickPromptsText((data.config.quickPrompts || []).join("\n"));
      setFaqs(data.config.faqs || []);
    }
  }, [data]);

  const addFaq = (e) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    setFaqs((prev) => [...prev, { ...newFaq, isActive: true }]);
    setNewFaq({ question: "", answer: "", category: "general" });
  };

  const removeFaq = (idx) => {
    setFaqs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    try {
      await updateConfig({
        enabled,
        botName,
        welcomeMessage,
        systemPrompt,
        quickPrompts: quickPromptsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        faqs,
      }).unwrap();
      toast.success("AI Chatbot settings & FAQs saved");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save chatbot settings");
    }
  };

  const provider = data?.provider;

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><Bot size={13} /> AI Customer Support</p>
            <h1>AI Concierge &amp; FAQ Knowledge Base</h1>
            <p className="admin-subtitle">Configure the live AI storefront chatbot, tone, quick prompts, and FAQ knowledge.</p>
          </div>
          <button type="button" className="button-primary" disabled={saving || isLoading} onClick={handleSave}>
            <Save size={15} /> {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>

        {provider && (
          <section className={`chatbot-status-banner ${provider.configured ? "ok" : "warn"}`}>
            {provider.configured ? (
              <>
                <CheckCircle2 size={18} />
                <span>
                  AI Provider Active: <b>{provider.provider.toUpperCase()}</b> ({provider.model}) — Live catalog, policies, and customer orders are connected.
                </span>
              </>
            ) : (
              <>
                <TriangleAlert size={18} />
                <span>
                  No AI API key detected on the server. Add <code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code> to <code>BD/.env</code> to enable live AI replies. Human support escalation remains active.
                </span>
              </>
            )}
          </section>
        )}

        <div className="admin-split-grid">
          <section className="management-panel">
            <h2>Concierge Identity &amp; Prompting</h2>
            <div className="management-form">
              <label className="filter-check">
                <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
                <span>Enable floating AI Concierge on storefront</span>
              </label>
              <div>
                <label htmlFor="cb-name">Assistant name</label>
                <input id="cb-name" value={botName} onChange={(e) => setBotName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="cb-welcome">Welcome message</label>
                <textarea id="cb-welcome" rows={3} value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} />
              </div>
              <div>
                <label htmlFor="cb-system">System instructions</label>
                <textarea id="cb-system" rows={5} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} />
              </div>
              <div>
                <label htmlFor="cb-prompts">Quick suggestion chips (one per line)</label>
                <textarea id="cb-prompts" rows={4} value={quickPromptsText} onChange={(e) => setQuickPromptsText(e.target.value)} />
              </div>
            </div>
          </section>

          <section className="management-panel">
            <h2>Store FAQs ({faqs.length})</h2>
            <form className="management-form" onSubmit={addFaq} style={{ marginBottom: 16 }}>
              <input
                placeholder="Question (e.g. Do you ship internationally?)"
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                required
              />
              <textarea
                rows={2}
                placeholder="Clear, accurate answer…"
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                required
              />
              <button type="submit" className="management-secondary-button">
                <Plus size={14} /> Add FAQ entry
              </button>
            </form>

            <div className="admin-list-stack">
              {faqs.map((faq, idx) => (
                <article key={faq._id || idx} className="admin-entity-row">
                  <div>
                    <strong>{faq.question}</strong>
                    <small>{faq.answer}</small>
                  </div>
                  <button type="button" className="icon-btn danger" onClick={() => removeFaq(idx)}>
                    <Trash2 size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default ChatbotManagement;
