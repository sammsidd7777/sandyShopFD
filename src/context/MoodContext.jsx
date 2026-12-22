/* eslint-disable react/prop-types */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useGetMoodsQuery } from "../store/adminApi";
import { imageUrl } from "../lib/api";

const STORAGE_KEY = "sandy_active_mood";

const PRESET_SCALES = {
  minimal: { notes: [261.63, 329.63, 392.0, 493.88], wave: "sine", tempoMs: 2600 },
  luxury: { notes: [220.0, 277.18, 329.63, 440.0], wave: "triangle", tempoMs: 3000 },
  streetwear: { notes: [146.83, 174.61, 220.0, 261.63], wave: "sawtooth", tempoMs: 1400 },
  party: { notes: [293.66, 369.99, 440.0, 587.33], wave: "triangle", tempoMs: 1100 },
  casual: { notes: [246.94, 293.66, 369.99, 440.0], wave: "sine", tempoMs: 2200 },
  summer: { notes: [329.63, 415.3, 493.88, 659.25], wave: "sine", tempoMs: 1900 },
};

const FALLBACK_MOODS = [
  {
    _id: "mood-minimal",
    name: "Minimal",
    slug: "minimal",
    tagline: "Quiet form, architectural monochrome",
    icon: "Feather",
    theme: { accent: "#111111", accentSoft: "#f2f0ec", surface: "#f7f6f3", background: "#ffffff", ink: "#0a0a0a", muted: "#6b6a67", heroGradient: "linear-gradient(135deg, #0b0b0b 0%, #262523 100%)" },
    musicPreset: "minimal",
    musicTitle: "Nordic Studio Piano",
    matchCategories: ["minimal", "women", "apparel", "sneakers"],
    matchKeywords: ["coat", "wool", "silk", "white", "classic", "court", "tailored"],
  },
  {
    _id: "mood-luxury",
    name: "Atelier",
    slug: "luxury",
    tagline: "Sculpted craft, nocturnal presence",
    icon: "Crown",
    theme: { accent: "#3d3326", accentSoft: "#f4efe6", surface: "#faf8f4", background: "#ffffff", ink: "#141210", muted: "#756d63", heroGradient: "linear-gradient(135deg, #14110e 0%, #3a3126 100%)" },
    musicPreset: "luxury",
    musicTitle: "Atelier Lounge Strings",
    matchCategories: ["luxury", "women", "men", "premium"],
    matchKeywords: ["cashmere", "silk", "leather", "blazer", "prm", "elevate"],
  },
  {
    _id: "mood-streetwear",
    name: "Monolith",
    slug: "streetwear",
    tagline: "Raw concrete lines, urban structure",
    icon: "Zap",
    theme: { accent: "#1f1f22", accentSoft: "#ececed", surface: "#f4f4f5", background: "#ffffff", ink: "#0a0a0b", muted: "#5a5a60", heroGradient: "linear-gradient(135deg, #09090b 0%, #27272a 100%)" },
    musicPreset: "streetwear",
    musicTitle: "Downtown Lo-Fi Pulse",
    matchCategories: ["streetwear", "men", "footwear", "jordan"],
    matchKeywords: ["overcoat", "trench", "trouser", "jordan", "air", "retro", "hoodie"],
  },
  {
    _id: "mood-party",
    name: "Nocturne",
    slug: "party",
    tagline: "After-hours drapery & liquid silk",
    icon: "Sparkles",
    theme: { accent: "#27232c", accentSoft: "#f1eff5", surface: "#f8f7fa", background: "#ffffff", ink: "#110f14", muted: "#6c6873", heroGradient: "linear-gradient(135deg, #0d0b10 0%, #2b2434 100%)" },
    musicPreset: "party",
    musicTitle: "Velvet Club Synth",
    matchCategories: ["party", "evening", "women"],
    matchKeywords: ["dress", "silk", "evening", "se", "elevate", "edition"],
  },
  {
    _id: "mood-casual",
    name: "Studio",
    slug: "casual",
    tagline: "Effortless drape for gallery & city",
    icon: "Coffee",
    theme: { accent: "#2c3238", accentSoft: "#eff1f3", surface: "#f5f6f7", background: "#ffffff", ink: "#111316", muted: "#666b72", heroGradient: "linear-gradient(135deg, #121519 0%, #343b44 100%)" },
    musicPreset: "casual",
    musicTitle: "Sunday Café Acoustic",
    matchCategories: ["casual", "lifestyle", "accessories"],
    matchKeywords: ["knit", "tee", "tote", "loafer", "rider", "casual"],
  },
  {
    _id: "mood-summer",
    name: "Limestone",
    slug: "summer",
    tagline: "Sun-bleached stone & airy linen",
    icon: "Sun",
    theme: { accent: "#474239", accentSoft: "#f4f1ea", surface: "#faf9f5", background: "#ffffff", ink: "#171512", muted: "#757067", heroGradient: "linear-gradient(135deg, #2b2722 0%, #6d6558 100%)" },
    musicPreset: "summer",
    musicTitle: "Coastal Horizon Breeze",
    matchCategories: ["summer", "vintage", "accessories"],
    matchKeywords: ["linen", "ivory", "sand", "palermo", "vintage", "white"],
  },
];

const MoodContext = createContext({
  moods: [],
  activeMood: null,
  selectMood: () => {},
  clearMood: () => {},
  isMusicPlaying: false,
  toggleMusic: () => {},
  volume: 0.25,
  setVolume: () => {},
  matchesMood: () => true,
});

export const MoodProvider = ({ children }) => {
  const { data: fetchedMoods } = useGetMoodsQuery();
  const moods = fetchedMoods?.length ? fetchedMoods : FALLBACK_MOODS;
  const [selectedSlug, setSelectedSlug] = useState(() =>
    typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) || "" : ""
  );
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.22);

  const audioRef = useRef(null);
  const synthRef = useRef({ ctx: null, timer: null, step: 0 });

  const activeMood = moods.find((m) => m.slug === selectedSlug) || null;

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (synthRef.current.timer) {
      clearInterval(synthRef.current.timer);
      synthRef.current.timer = null;
    }
    if (synthRef.current.ctx) {
      synthRef.current.ctx.close().catch(() => {});
      synthRef.current.ctx = null;
    }
  }, []);

  const startMoodAudio = useCallback(
    (mood, vol) => {
      stopAudio();
      if (!mood) return;
      if (mood.musicUrl) {
        const src = /^https?:\/\//i.test(mood.musicUrl) ? mood.musicUrl : imageUrl(mood.musicUrl);
        const el = new Audio(src);
        el.loop = true;
        el.volume = vol;
        el.play().catch(() => {});
        audioRef.current = el;
        return;
      }
      // Ambient Web Audio API synthesizer per mood preset
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const preset = PRESET_SCALES[mood.musicPreset] || PRESET_SCALES.minimal;
      synthRef.current.ctx = ctx;
      synthRef.current.step = 0;

      const playChord = () => {
        if (!synthRef.current.ctx || synthRef.current.ctx.state === "closed") return;
        const now = ctx.currentTime;
        const baseFreq = preset.notes[synthRef.current.step % preset.notes.length];
        synthRef.current.step += 1;
        [baseFreq, baseFreq * 1.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          osc.type = preset.wave;
          osc.frequency.setValueAtTime(freq, now);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(900, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime((vol * 0.14) / (idx + 1), now + 0.45);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.tempoMs / 1000);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + preset.tempoMs / 1000 + 0.05);
        });
      };

      playChord();
      synthRef.current.timer = setInterval(playChord, preset.tempoMs);
    },
    [stopAudio]
  );

  // Apply dynamic CSS theme variables when mood changes
  useEffect(() => {
    const root = document.documentElement;
    if (!activeMood?.theme) {
      root.style.removeProperty("--accent");
      root.style.removeProperty("--accent-soft");
      root.style.removeProperty("--surface");
      root.style.removeProperty("--ink");
      root.style.removeProperty("--muted");
      root.style.removeProperty("--hero-gradient");
      root.removeAttribute("data-active-mood");
      return;
    }
    const { accent, accentSoft, surface, ink, muted, heroGradient } = activeMood.theme;
    if (accent) root.style.setProperty("--accent", accent);
    if (accentSoft) root.style.setProperty("--accent-soft", accentSoft);
    if (surface) root.style.setProperty("--surface", surface);
    if (ink) root.style.setProperty("--ink", ink);
    if (muted) root.style.setProperty("--muted", muted);
    if (heroGradient) root.style.setProperty("--hero-gradient", heroGradient);
    root.setAttribute("data-active-mood", activeMood.slug);
  }, [activeMood]);

  useEffect(() => {
    if (isMusicPlaying && activeMood) {
      startMoodAudio(activeMood, volume);
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [isMusicPlaying, activeMood, volume, startMoodAudio, stopAudio]);

  const selectMood = (slug) => {
    setSelectedSlug(slug);
    if (slug) window.localStorage.setItem(STORAGE_KEY, slug);
    else window.localStorage.removeItem(STORAGE_KEY);
  };

  const clearMood = () => {
    setIsMusicPlaying(false);
    selectMood("");
  };

  const toggleMusic = () => {
    if (!activeMood) {
      selectMood(moods[0]?.slug || "minimal");
      setIsMusicPlaying(true);
      return;
    }
    setIsMusicPlaying((prev) => !prev);
  };

  const matchesMood = useCallback(
    (product, moodObj = activeMood) => {
      if (!moodObj || !product) return true;
      const productMoods = (product.moods || []).map((m) => m.toLowerCase());
      if (productMoods.includes(moodObj.slug.toLowerCase())) return true;
      const text = `${product.productName || ""} ${product.productBrand || ""} ${product.productCategory || ""} ${product.productType || ""} ${product.productDescription || ""}`.toLowerCase();
      const cats = (moodObj.matchCategories || []).map((c) => c.toLowerCase());
      const kws = (moodObj.matchKeywords || []).map((k) => k.toLowerCase());
      return cats.some((c) => text.includes(c)) || kws.some((k) => text.includes(k));
    },
    [activeMood]
  );

  return (
    <MoodContext.Provider
      value={{
        moods,
        activeMood,
        selectMood,
        clearMood,
        isMusicPlaying,
        toggleMusic,
        volume,
        setVolume,
        matchesMood,
      }}
    >
      {children}
    </MoodContext.Provider>
  );
};

export const useMood = () => useContext(MoodContext);
