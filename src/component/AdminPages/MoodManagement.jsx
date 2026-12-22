import { useState } from "react";
import { Music2, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import {
  useCreateMoodMutation,
  useDeleteMoodMutation,
  useGetAdminMoodsQuery,
  useUpdateMoodMutation,
} from "../../store/adminApi";

const PRESETS = ["minimal", "luxury", "streetwear", "party", "casual", "summer"];
const ICONS = ["Feather", "Crown", "Zap", "Sparkles", "Coffee", "Sun"];

const MoodManagement = () => {
  const { data: moods = [], isLoading } = useGetAdminMoodsQuery();
  const [createMood, { isLoading: saving }] = useCreateMoodMutation();
  const [updateMood] = useUpdateMoodMutation();
  const [deleteMood] = useDeleteMoodMutation();

  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("Sparkles");
  const [accent, setAccent] = useState("#244b3b");
  const [surface, setSurface] = useState("#f5f6f2");
  const [musicPreset, setMusicPreset] = useState("minimal");
  const [musicTitle, setMusicTitle] = useState("Ambient Storefront Mix");
  const [musicUrl, setMusicUrl] = useState("");
  const [matchCategories, setMatchCategories] = useState("");
  const [matchKeywords, setMatchKeywords] = useState("");
  const [isActive, setIsActive] = useState(true);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setTagline("");
    setDescription("");
    setIcon("Sparkles");
    setAccent("#244b3b");
    setSurface("#f5f6f2");
    setMusicPreset("minimal");
    setMusicTitle("Ambient Storefront Mix");
    setMusicUrl("");
    setMatchCategories("");
    setMatchKeywords("");
    setIsActive(true);
  };

  const startEdit = (mood) => {
    setEditing(mood);
    setName(mood.name);
    setTagline(mood.tagline || "");
    setDescription(mood.description || "");
    setIcon(mood.icon || "Sparkles");
    setAccent(mood.theme?.accent || "#244b3b");
    setSurface(mood.theme?.surface || "#f5f6f2");
    setMusicPreset(mood.musicPreset || "minimal");
    setMusicTitle(mood.musicTitle || "");
    setMusicUrl(mood.musicUrl || "");
    setMatchCategories((mood.matchCategories || []).join(", "));
    setMatchKeywords((mood.matchKeywords || []).join(", "));
    setIsActive(mood.isActive !== false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("name", name);
    form.set("tagline", tagline);
    form.set("description", description);
    form.set("icon", icon);
    form.set("musicPreset", musicPreset);
    form.set("musicTitle", musicTitle);
    form.set("musicUrl", musicUrl);
    form.set("matchCategories", matchCategories);
    form.set("matchKeywords", matchKeywords);
    form.set("isActive", String(isActive));
    form.set(
      "theme",
      JSON.stringify({
        accent,
        surface,
        heroGradient: `linear-gradient(135deg, #171817 0%, ${accent} 100%)`,
      })
    );
    try {
      if (editing) {
        await updateMood({ id: editing._id, body: form }).unwrap();
        toast.success(`Updated "${name}" mood`);
      } else {
        await createMood(form).unwrap();
        toast.success(`Created "${name}" mood`);
      }
      e.currentTarget.reset();
      resetForm();
    } catch (err) {
      toast.error(err?.data?.message || "Could not save mood");
    }
  };

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><Sparkles size={13} /> Storefront Experience</p>
            <h1>Shop by Mood Manager</h1>
            <p className="admin-subtitle">Configure storefront themes, matching products, banners, and background soundtracks.</p>
          </div>
        </div>

        <div className="admin-split-grid">
          <section className="management-panel">
            <h2>{editing ? `Edit "${editing.name}"` : "Create mood"}</h2>
            <form className="management-form" onSubmit={handleSubmit} encType="multipart/form-data">
              <div className="management-form-grid">
                <div>
                  <label htmlFor="mood-name">Mood name</label>
                  <input id="mood-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Luxury" />
                </div>
                <div>
                  <label htmlFor="mood-icon">Icon</label>
                  <select id="mood-icon" value={icon} onChange={(e) => setIcon(e.target.value)}>
                    {ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="mood-tagline">Hero tagline</label>
                <input id="mood-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Refined craft, gilded evening presence" />
              </div>
              <div>
                <label htmlFor="mood-desc">Description</label>
                <textarea id="mood-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="mood-accent">Accent color</label>
                  <input id="mood-accent" type="color" value={accent} onChange={(e) => setAccent(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="mood-surface">Surface tint</label>
                  <input id="mood-surface" type="color" value={surface} onChange={(e) => setSurface(e.target.value)} />
                </div>
              </div>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="mood-preset">Synth music preset</label>
                  <select id="mood-preset" value={musicPreset} onChange={(e) => setMusicPreset(e.target.value)}>
                    {PRESETS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="mood-music-title">Track label</label>
                  <input id="mood-music-title" value={musicTitle} onChange={(e) => setMusicTitle(e.target.value)} />
                </div>
              </div>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="mood-banner">Mood hero banner (image)</label>
                  <input id="mood-banner" name="bannerImage" type="file" accept="image/*" />
                </div>
                <div>
                  <label htmlFor="mood-audio">Custom audio file (MP3/WAV)</label>
                  <input id="mood-audio" name="musicFile" type="file" accept="audio/*" />
                </div>
              </div>
              <div>
                <label htmlFor="mood-music-url">Or external audio URL (optional)</label>
                <input id="mood-music-url" value={musicUrl} onChange={(e) => setMusicUrl(e.target.value)} placeholder="https://…" />
              </div>
              <div className="management-form-grid">
                <div>
                  <label htmlFor="mood-cats">Matching categories (comma-separated)</label>
                  <input id="mood-cats" value={matchCategories} onChange={(e) => setMatchCategories(e.target.value)} placeholder="sneakers, luxury" />
                </div>
                <div>
                  <label htmlFor="mood-kws">Matching keywords (comma-separated)</label>
                  <input id="mood-kws" value={matchKeywords} onChange={(e) => setMatchKeywords(e.target.value)} placeholder="leather, gold, retro" />
                </div>
              </div>
              <label className="filter-check">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                <span>Visible on storefront</span>
              </label>
              <div className="admin-inline-actions">
                <button type="submit" className="button-primary" disabled={saving}>
                  <Plus size={15} /> {editing ? "Update mood" : "Save mood"}
                </button>
                {editing && (
                  <button type="button" className="management-secondary-button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="management-panel">
            <h2>Active moods ({moods.length})</h2>
            {isLoading ? (
              <p className="loading-state">Loading moods…</p>
            ) : (
              <div className="admin-list-stack">
                {moods.map((mood) => (
                  <article key={mood._id} className="admin-entity-row">
                    <div className="admin-entity-main">
                      <span
                        className="admin-color-swatch"
                        style={{ background: mood.theme?.accent || "#244b3b" }}
                      />
                      <div>
                        <strong>{mood.name}</strong>
                        <small>{mood.tagline || mood.slug}</small>
                        <small><Music2 size={11} /> {mood.musicTitle || mood.musicPreset}</small>
                      </div>
                    </div>
                    <div className="admin-entity-actions">
                      <button type="button" className="icon-btn" onClick={() => startEdit(mood)} title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={async () => {
                          if (!window.confirm(`Delete mood "${mood.name}"?`)) return;
                          await deleteMood(mood._id).unwrap();
                          toast.success("Mood deleted");
                        }}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default MoodManagement;
