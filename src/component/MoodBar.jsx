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
    <section className={`lux-mood-bar${compact ? " compact" : ""}`} aria-label="Curate by Atmosphere">
      <div className="lux-mood-head">
        <div>
          <span className="lux-eyebrow">ATELIER ATMOSPHERE</span>
          {!compact && (
            <p className="lux-mood-sub">
              {activeMood
                ? `${activeMood.name} — ${activeMood.tagline || activeMood.description}`
                : "Tailor the editorial palette, curated edit, and studio soundscape."}
            </p>
          )}
        </div>

        <div className="lux-mood-controls">
          <button
            type="button"
            className={`lux-mood-audio${isMusicPlaying ? " playing" : ""}`}
            onClick={toggleMusic}
          >
            {isMusicPlaying ? <Music2 size={13} /> : <VolumeX size={13} />}
            <span>{isMusicPlaying ? activeMood?.musicTitle || "STUDIO AUDIO ON" : "SOUNDTRACK"}</span>
          </button>
          {isMusicPlaying && (
            <label className="lux-mood-vol" aria-label="Soundtrack volume">
              <Volume2 size={13} aria-hidden="true" />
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
            <button type="button" className="lux-mood-reset" onClick={clearMood}>
              <RotateCcw size={12} /> RESET
            </button>
          )}
        </div>
      </div>

      <div className="lux-mood-tabs" role="tablist" aria-label="Storefront atmospheres">
        {moods.map((mood) => {
          const Icon = ICON_MAP[mood.icon] || Sparkles;
          const isSelected = activeMood?.slug === mood.slug;
          return (
            <motion.button
              key={mood._id || mood.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              whileTap={{ scale: 0.98 }}
              className={`lux-mood-tab${isSelected ? " active" : ""}`}
              onClick={() => (isSelected ? clearMood() : selectMood(mood.slug))}
            >
              <Icon size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>{mood.name}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

export default MoodBar;
