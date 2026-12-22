/* eslint-disable react/prop-types */

export default function DemoModeNotice({ compact = false }) {
  return (
    <aside className={`lux-demo-notice${compact ? " compact" : ""}`} role="status">
      <strong>LOOKBOOK PREVIEW</strong>
      <span>
        Displaying curated studio archive pieces while the live inventory API is offline. Connect the backend to enable bag &amp; wishlist checkout.
      </span>
    </aside>
  );
}
