import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  LayoutPanelTop,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminPlane from "./AdminPlane";
import { DEFAULT_NAVBAR_CONFIG } from "../../context/NavbarContext";
import { useGetPublicSettingsQuery, useUpdateSettingsMutation } from "../../store/adminApi";

const ICON_OPTIONS = ["Home", "Store", "Sparkles", "Package", "Heart", "HelpCircle", "Tag", "ShoppingBag"];

const NavbarCustomizer = () => {
  const { data: settings, isLoading } = useGetPublicSettingsQuery();
  const [updateSettings, { isLoading: publishing }] = useUpdateSettingsMutation();

  const [nav, setNav] = useState(DEFAULT_NAVBAR_CONFIG);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [newItem, setNewItem] = useState({ label: "", href: "/shop", icon: "Store", isExternal: false });

  useEffect(() => {
    if (settings?.navbar) {
      setNav({
        ...DEFAULT_NAVBAR_CONFIG,
        ...settings.navbar,
        items: settings.navbar.items?.length ? settings.navbar.items : DEFAULT_NAVBAR_CONFIG.items,
      });
    }
  }, [settings]);

  const addLink = (e) => {
    e.preventDefault();
    if (!newItem.label.trim() || !newItem.href.trim()) return;
    const item = {
      id: `nav-${Date.now()}`,
      label: newItem.label.trim(),
      href: newItem.href.trim(),
      icon: newItem.icon,
      isExternal: newItem.isExternal,
      isVisible: true,
      order: nav.items.length + 1,
      children: [],
    };
    setNav((prev) => ({ ...prev, items: [...prev.items, item] }));
    setNewItem({ label: "", href: "/shop", icon: "Store", isExternal: false });
  };

  const moveItem = (idx, dir) => {
    const next = [...nav.items];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setNav((prev) => ({
      ...prev,
      items: next.map((it, i) => ({ ...it, order: i + 1 })),
    }));
  };

  const toggleItem = (id) => {
    setNav((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, isVisible: !it.isVisible } : it)),
    }));
  };

  const removeItem = (id) => {
    setNav((prev) => ({ ...prev, items: prev.items.filter((it) => it.id !== id) }));
  };

  const addDropdownChild = (parentId) => {
    const label = window.prompt("Dropdown link label (e.g. Sneakers):");
    if (!label?.trim()) return;
    const href = window.prompt("Target URL (e.g. /shop?category=Sneakers):", "/shop");
    if (!href?.trim()) return;
    setNav((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === parentId
          ? { ...it, children: [...(it.children || []), { label: label.trim(), href: href.trim() }] }
          : it
      ),
    }));
  };

  const removeDropdownChild = (parentId, childIdx) => {
    setNav((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === parentId
          ? { ...it, children: (it.children || []).filter((_, i) => i !== childIdx) }
          : it
      ),
    }));
  };

  const handlePublish = async () => {
    try {
      await updateSettings({ navbar: nav, defaultNavbarPosition: nav.desktopPosition }).unwrap();
      toast.success("Global navbar published to all storefront visitors!");
    } catch (err) {
      toast.error(err?.data?.message || "Could not publish navbar settings");
    }
  };

  const activePreviewPos = previewDevice === "mobile" ? nav.mobilePosition : nav.desktopPosition;
  const visibleItems = nav.items.filter((i) => i.isVisible !== false);

  return (
    <div className="admin-layout dashboard-layout">
      <AdminPlane />
      <main className="admin-dashboard premium-dashboard management-page">
        <div className="management-heading-row">
          <div>
            <p className="eyebrow"><LayoutPanelTop size={13} /> Super Admin Appearance</p>
            <h1>Global Navbar Customizer</h1>
            <p className="admin-subtitle">Design desktop &amp; mobile navigation layouts, custom links, dropdowns, and branding — preview live before publishing.</p>
          </div>
          <button type="button" className="button-primary" disabled={publishing || isLoading} onClick={handlePublish}>
            <Save size={15} /> {publishing ? "Publishing…" : "Publish Globally"}
          </button>
        </div>

        {/* Live Interactive Preview */}
        <section className="management-panel navbar-preview-panel">
          <div className="management-heading-row" style={{ marginBottom: 14 }}>
            <h2><Eye size={16} /> Live Preview ({activePreviewPos.toUpperCase()})</h2>
            <div className="admin-tab-pills">
              <button type="button" className={previewDevice === "desktop" ? "active" : ""} onClick={() => setPreviewDevice("desktop")}>
                <Monitor size={14} /> Desktop
              </button>
              <button type="button" className={previewDevice === "mobile" ? "active" : ""} onClick={() => setPreviewDevice("mobile")}>
                <Smartphone size={14} /> Mobile
              </button>
            </div>
          </div>

          <div className={`navbar-preview-stage device-${previewDevice} pos-${activePreviewPos}`}>
            <div
              className="navbar-preview-bar"
              style={{
                background: nav.backgroundColor,
                color: nav.textColor,
                minHeight: activePreviewPos === "left" ? 210 : `${Math.min(82, nav.heightPx)}px`,
                justifyContent:
                  nav.alignment === "center"
                    ? "center"
                    : nav.alignment === "left"
                    ? "flex-start"
                    : "space-between",
              }}
            >
              <strong style={{ fontSize: `${nav.logoSize}px`, letterSpacing: "-0.05em" }}>{nav.logoText}</strong>
              <div className={`navbar-preview-links spacing-${nav.spacing}`}>
                {visibleItems.map((it, idx) => (
                  <span
                    key={it.id}
                    style={idx === 0 ? { color: nav.accentColor, fontWeight: 700 } : undefined}
                  >
                    {it.label}
                    {it.children?.length > 0 ? ` ▾ (${it.children.length})` : ""}
                  </span>
                ))}
              </div>
            </div>
            <div className="navbar-preview-canvas-body">
              <span>Storefront Content Area · {previewDevice === "mobile" ? "Mobile Viewport" : "Desktop Viewport"}</span>
            </div>
          </div>
        </section>

        <div className="admin-split-grid">
          {/* Style & Layout Controls */}
          <section className="management-panel">
            <h2>Layout, Branding &amp; Colors</h2>
            <div className="management-form">
              <div className="management-form-grid">
                <div>
                  <label htmlFor="nb-desktop">Desktop Layout</label>
                  <select id="nb-desktop" value={nav.desktopPosition} onChange={(e) => setNav({ ...nav, desktopPosition: e.target.value })}>
                    <option value="top">Top Navbar</option>
                    <option value="left">Left Sidebar</option>
                    <option value="bottom">Bottom Floating Dock</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-mobile">Mobile Layout</label>
                  <select id="nb-mobile" value={nav.mobilePosition} onChange={(e) => setNav({ ...nav, mobilePosition: e.target.value })}>
                    <option value="top">Top Header</option>
                    <option value="bottom">Bottom App Bar</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-logo">Logo Text</label>
                  <input id="nb-logo" value={nav.logoText} onChange={(e) => setNav({ ...nav, logoText: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="nb-logosize">Logo Size ({nav.logoSize}px)</label>
                  <input id="nb-logosize" type="range" min="14" max="32" value={nav.logoSize} onChange={(e) => setNav({ ...nav, logoSize: Number(e.target.value) })} />
                </div>
                <div>
                  <label htmlFor="nb-height">Navbar Height ({nav.heightPx}px)</label>
                  <input id="nb-height" type="range" min="54" max="92" value={nav.heightPx} onChange={(e) => setNav({ ...nav, heightPx: Number(e.target.value) })} />
                </div>
                <div>
                  <label htmlFor="nb-align">Alignment</label>
                  <select id="nb-align" value={nav.alignment} onChange={(e) => setNav({ ...nav, alignment: e.target.value })}>
                    <option value="between">Space Between (Classic)</option>
                    <option value="center">Centered</option>
                    <option value="left">Left Aligned</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nb-spacing">Link Spacing</label>
                  <select id="nb-spacing" value={nav.spacing} onChange={(e) => setNav({ ...nav, spacing: e.target.value })}>
                    <option value="compact">Compact</option>
                    <option value="comfortable">Comfortable</option>
                    <option value="spacious">Spacious</option>
                  </select>
                </div>
              </div>

              <div className="management-form-grid">
                <div>
                  <label htmlFor="nb-bg">Background</label>
                  <input id="nb-bg" type="color" value={nav.backgroundColor} onChange={(e) => setNav({ ...nav, backgroundColor: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="nb-ink">Text Color</label>
                  <input id="nb-ink" type="color" value={nav.textColor} onChange={(e) => setNav({ ...nav, textColor: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="nb-accent">Active Accent</label>
                  <input id="nb-accent" type="color" value={nav.accentColor} onChange={(e) => setNav({ ...nav, accentColor: e.target.value })} />
                </div>
              </div>

              <div className="settings-toggles">
                <label className="filter-check">
                  <input type="checkbox" checked={nav.blurGlass} onChange={(e) => setNav({ ...nav, blurGlass: e.target.checked })} />
                  <span>Frosted glass blur</span>
                </label>
                <label className="filter-check">
                  <input type="checkbox" checked={nav.showAnnouncement} onChange={(e) => setNav({ ...nav, showAnnouncement: e.target.checked })} />
                  <span>Show top announcement bar</span>
                </label>
              </div>
            </div>
          </section>

          {/* Navigation Items & Dropdowns */}
          <section className="management-panel">
            <h2>Navigation Links &amp; Dropdowns</h2>
            <form className="management-form" onSubmit={addLink} style={{ marginBottom: 16 }}>
              <div className="management-form-grid">
                <input placeholder="Link label (e.g. New Drops)" value={newItem.label} onChange={(e) => setNewItem({ ...newItem, label: e.target.value })} required />
                <input placeholder="Path or URL (e.g. /shop)" value={newItem.href} onChange={(e) => setNewItem({ ...newItem, href: e.target.value })} required />
                <select value={newItem.icon} onChange={(e) => setNewItem({ ...newItem, icon: e.target.value })}>
                  {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
                <button type="submit" className="button-primary"><Plus size={14} /> Add Link</button>
              </div>
            </form>

            <div className="admin-list-stack">
              {nav.items.map((item, idx) => (
                <article key={item.id} className="admin-entity-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div>
                      <strong>{item.label}</strong>
                      <small>{item.href} · Icon: {item.icon}</small>
                    </div>
                    <div className="admin-entity-actions">
                      <button type="button" className="icon-btn" onClick={() => moveItem(idx, -1)} title="Move up"><ArrowUp size={14} /></button>
                      <button type="button" className="icon-btn" onClick={() => moveItem(idx, 1)} title="Move down"><ArrowDown size={14} /></button>
                      <button type="button" className={`status-toggle ${item.isVisible ? "active" : ""}`} onClick={() => toggleItem(item.id)}>
                        {item.isVisible ? "Visible" : "Hidden"}
                      </button>
                      <button type="button" className="management-secondary-button" onClick={() => addDropdownChild(item.id)}>
                        + Dropdown
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => removeItem(item.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {item.children?.length > 0 && (
                    <div className="nav-children-chips">
                      {item.children.map((ch, cIdx) => (
                        <span key={`${ch.href}-${cIdx}`} className="nav-child-chip">
                          {ch.label} ({ch.href})
                          <button type="button" onClick={() => removeDropdownChild(item.id, cIdx)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default NavbarCustomizer;
