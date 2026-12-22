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
    tagline: "Quiet form, considered essentials",
    icon: "Feather",
    theme: { accent: "#244b3b", accentSoft: "#eaf1ed", surface: "#f5f6f2", background: "#ffffff", ink: "#171817", muted: "#737873", heroGradient: "linear-gradient(135deg, #1b2a24 0%, #2d4e40 100%)" },
    musicPreset: "minimal",
    musicTitle: "Nordic Studio Piano",
    matchCategories: ["minimal", "sneakers"],
    matchKeywords: ["white", "classic", "court"],
  },
  {
    _id: "mood-luxury",
    name: "Luxury",
    slug: "luxury",
    tagline: "Refined craft, gilded evening presence",
    icon: "Crown",
    theme: { accent: "#9a7432", accentSoft: "#f7f0e1", surface: "#faf7f2", background: "#fffdf9", ink: "#1c1813", muted: "#7a6f61", heroGradient: "linear-gradient(135deg, #1d1712 0%, #5c431b 100%)" },
    musicPreset: "luxury",
    musicTitle: "Atelier Lounge Strings",
    matchCategories: ["luxury", "premium"],
    matchKeywords: ["prm", "leather", "elevate"],
  },
  {
    _id: "mood-streetwear",
    name: "Streetwear",
    slug: "streetwear",
    tagline: "Bold graphics, urban kinetic energy",
    icon: "Zap",
    theme: { accent: "#d9480f", accentSoft: "#fff0e6", surface: "#f4f4f5", background: "#ffffff", ink: "#111113", muted: "#52525b", heroGradient: "linear-gradient(135deg, #141418 0%, #9c2f0c 100%)" },
    musicPreset: "streetwear",
    musicTitle: "Downtown Lo-Fi Pulse",
    matchCategories: ["streetwear", "jordan"],
    matchKeywords: ["jordan", "air", "retro"],
  },
  {
    _id: "mood-party",
    name: "Party",
    slug: "party",
    tagline: "After-hours shimmer & magnetic silhouettes",
    icon: "Sparkles",
    theme: { accent: "#7c3aed", accentSoft: "#f3e8ff", surface: "#f8f5ff", background: "#ffffff", ink: "#1a1326", muted: "#6b5d82", heroGradient: "linear-gradient(135deg, #1b1033 0%, #6d28d9 100%)" },
    musicPreset: "party",
    musicTitle: "Velvet Club Synth",
    matchCategories: ["party", "evening"],
    matchKeywords: ["se", "elevate", "edition"],
  },
  {
    _id: "mood-casual",
    name: "Casual",
    slug: "casual",
    tagline: "Effortless comfort for every weekday & weekend",
    icon: "Coffee",
    theme: { accent: "#2563eb", accentSoft: "#eff6ff", surface: "#f4f7fb", background: "#ffffff", ink: "#141d2b", muted: "#64748b", heroGradient: "linear-gradient(135deg, #172554 0%, #2563eb 100%)" },
    musicPreset: "casual",
    musicTitle: "Sunday Café Acoustic",
    matchCategories: ["casual", "lifestyle"],
    matchKeywords: ["rider", "easy", "kaptir", "casual"],
  },
  {
    _id: "mood-summer",
    name: "Summer",
    slug: "summer",
    tagline: "Sun-washed tones & breezy coastal textures",
    icon: "Sun",
    theme: { accent: "#0d9488", accentSoft: "#e6faf7", surface: "#f7faf8", background: "#ffffff", ink: "#132220", muted: "#5b7370", heroGradient: "linear-gradient(135deg, #0f766e 0%, #f59e0b 100%)" },
    musicPreset: "summer",
    musicTitle: "Coastal Horizon Breeze",
    matchCategories: ["summer", "vintage"],
    matchKeywords: ["palermo", "vintage", "white"],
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
