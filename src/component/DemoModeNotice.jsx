/* eslint-disable react/prop-types */

export default function DemoModeNotice({ compact = false }) {
  return (
    <aside className={`demo-mode-notice${compact ? " compact" : ""}`} role="status">
      <strong>Demo preview</strong>
      <span>
        Sample products are shown because the catalog is empty or unavailable. Cart and wishlist need a live backend.
      </span>
    </aside>
  );
}
