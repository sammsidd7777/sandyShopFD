/* eslint-disable react/prop-types */
import { motion } from "framer-motion";
import {
  Coffee,
  Crown,
  Feather,
  Music2,
  RotateCcw,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useMood } from "../context/MoodContext";

const ICON_MAP = {
  Feather,
  Crown,
  Zap,
  Sparkles,
  Coffee,
  Sun,
};

const MoodBar = ({ compact = false }) => {
  const {
    moods,
    activeMood,
    selectMood,
    clearMood,
    isMusicPlaying,
    toggleMusic,
    volume,
    setVolume,
  } = useMood();

  if (!moods.length) return null;

  return (
    <section className={`mood-bar${compact ? " compact" : ""}`} aria-label="Shop by Mood">
      <div className="mood-bar-header">
        <div>
          <span className="mood-bar-eyebrow">
            <Sparkles size={13} aria-hidden="true" /> Shop by Mood
          </span>
          {!compact && (
            <p className="mood-bar-sub">
              {activeMood
                ? `${activeMood.name} — ${activeMood.tagline || activeMood.description}`
                : "Transform the entire storefront theme, curated picks, and ambient music to match your vibe."}
            </p>
          )}
        </div>

        <div className="mood-audio-controls">
          <button
            type="button"
            className={`mood-music-pill${isMusicPlaying ? " playing" : ""}`}
            onClick={toggleMusic}
          >
            {isMusicPlaying ? <Music2 size={14} /> : <VolumeX size={14} />}
            <span>
              {isMusicPlaying
                ? activeMood?.musicTitle || "Playing Mood Audio"
                : "Play Mood Music"}
            </span>
          </button>
          {isMusicPlaying && (
            <label className="mood-volume" aria-label="Music volume">
              <Volume2 size={14} aria-hidden="true" />
              <input
                type="range"
                min="0.05"
                max="0.8"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
              />
            </label>
          )}
          {activeMood && (
            <button type="button" className="mood-reset-btn" onClick={clearMood} title="Reset to default theme">
              <RotateCcw size={13} /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="mood-pills" role="tablist" aria-label="Storefront moods">
        {moods.map((mood) => {
          const Icon = ICON_MAP[mood.icon] || Sparkles;
          const isSelected = activeMood?.slug === mood.slug;
          return (
            <motion.button
              key={mood._id || mood.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`mood-pill${isSelected ? " active" : ""}`}
              style={
                isSelected
                  ? {
                      background: mood.theme?.accent || "var(--accent)",
                      borderColor: mood.theme?.accent || "var(--accent)",
                      color: "#fff",
                    }
                  : { "--pill-accent": mood.theme?.accent || "#244b3b" }
              }
              onClick={() => (isSelected ? clearMood() : selectMood(mood.slug))}
            >
              <span
                className="mood-swatch"
                style={{ background: mood.theme?.accent || "#244b3b" }}
                aria-hidden="true"
              />
              <Icon size={14} aria-hidden="true" />
              <span>{mood.name}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

export default MoodBar;
