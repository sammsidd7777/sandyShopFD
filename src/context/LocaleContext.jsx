/* eslint-disable react/prop-types */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

const CURRENCIES = {
  INR: { code: "INR", symbol: "₹", locale: "en-IN", rate: 1, label: "INDIA · INR ₹" },
  USD: { code: "USD", symbol: "$", locale: "en-US", rate: 0.012, label: "UNITED STATES · USD $" },
  EUR: { code: "EUR", symbol: "€", locale: "fr-FR", rate: 0.011, label: "EUROPE · EUR €" },
  GBP: { code: "GBP", symbol: "£", locale: "en-GB", rate: 0.0094, label: "UNITED KINGDOM · GBP £" },
};

const DICTIONARIES = {
  EN: {
    announcement: "COLLECTION 01 / 2026 — COMPLIMENTARY EXPRESS SHIPPING OVER",
    menu: "MENU",
    close: "CLOSE",
    search: "SEARCH",
    bag: "BAG",
    account: "ACCOUNT",
    login: "LOG IN",
    shopNow: "SHOP NOW",
    exploreCampaign: "EXPLORE FILM",
    newArrivals: "New Arrivals",
    women: "Women",
    men: "Men",
    collection: "Collection",
    tryOn: "Atelier Try-On",
    orders: "Orders",
    quickAdd: "QUICK ADD",
    quickView: "QUICK VIEW",
    compare: "COMPARE",
    addToBag: "ADD TO BAG",
    viewPiece: "VIEW PIECE",
    newsletterTitle: "Receive private dispatches from the studio.",
    subscribe: "SUBSCRIBE",
  },
  FR: {
    announcement: "COLLECTION 01 / 2026 — LIVRAISON EXPRESS OFFERTE DÈS",
    menu: "MENU",
    close: "FERMER",
    search: "RECHERCHER",
    bag: "PANIER",
    account: "COMPTE",
    login: "CONNEXION",
    shopNow: "DÉCOUVRIR",
    exploreCampaign: "VOIR LE FILM",
    newArrivals: "Nouveautés",
    women: "Femme",
    men: "Homme",
    collection: "Collection",
    tryOn: "Essayage IA",
    orders: "Commandes",
    quickAdd: "AJOUTER",
    quickView: "APERÇU",
    compare: "COMPARER",
    addToBag: "AJOUTER AU PANIER",
    viewPiece: "VOIR LA PIÈCE",
    newsletterTitle: "Recevez les éditions privées de l'atelier.",
    subscribe: "S'INSCRIRE",
  },
  ES: {
    announcement: "COLECCIÓN 01 / 2026 — ENVÍO EXPRÉS CORTESÍA EN PEDIDOS DESDE",
    menu: "MENÚ",
    close: "CERRAR",
    search: "BUSCAR",
    bag: "BOLSA",
    account: "CUENTA",
    login: "ACCEDER",
    shopNow: "COMPRAR",
    exploreCampaign: "VER CAMPAÑA",
    newArrivals: "Novedades",
    women: "Mujer",
    men: "Hombre",
    collection: "Colección",
    tryOn: "Probador IA",
    orders: "Pedidos",
    quickAdd: "AÑADIR",
    quickView: "VISTA RÁPIDA",
    compare: "COMPARAR",
    addToBag: "AÑADIR A LA BOLSA",
    viewPiece: "VER PRENDA",
    newsletterTitle: "Recibe notas privadas desde el estudio.",
    subscribe: "SUSCRIBIRSE",
  },
};

const LocaleContext = createContext({
  currency: "INR",
  setCurrency: () => {},
  language: "EN",
  setLanguage: () => {},
  formatPrice: (v) => String(v),
  t: (k) => k,
  currencies: CURRENCIES,
  languages: ["EN", "FR", "ES"],
  soundEnabled: false,
  toggleSound: () => {},
  playClick: () => {},
  playHover: () => {},
  quickViewProduct: null,
  openQuickView: () => {},
  closeQuickView: () => {},
  compareItems: [],
  toggleCompare: () => {},
  clearCompare: () => {},
});

export const LocaleProvider = ({ children }) => {
  const [currency, setCurrencyState] = useState(() => {
    if (typeof window === "undefined") return "INR";
    const saved = window.localStorage.getItem("sandy_currency");
    return CURRENCIES[saved] ? saved : "INR";
  });

  const [language, setLanguageState] = useState(() => {
    if (typeof window === "undefined") return "EN";
    const saved = window.localStorage.getItem("sandy_language");
    return DICTIONARIES[saved] ? saved : "EN";
  });

  // Sound is strictly muted by default (zero automatic audio playback)
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef(null);

  // Quick View & Product Comparison state
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [compareItems, setCompareItems] = useState([]);

  const setCurrency = useCallback((code) => {
    if (!CURRENCIES[code]) return;
    setCurrencyState(code);
    window.localStorage.setItem("sandy_currency", code);
  }, []);

  const setLanguage = useCallback((lang) => {
    if (!DICTIONARIES[lang]) return;
    setLanguageState(lang);
    window.localStorage.setItem("sandy_language", lang);
    document.documentElement.lang = lang.toLowerCase();
  }, []);

  const formatPrice = useCallback(
    (amountInr) => {
      const cfg = CURRENCIES[currency] || CURRENCIES.INR;
      const converted = Math.round((Number(amountInr) || 0) * cfg.rate);
      return new Intl.NumberFormat(cfg.locale, {
        style: "currency",
        currency: cfg.code,
        maximumFractionDigits: 0,
      }).format(converted);
    },
    [currency]
  );

  const t = useCallback(
    (key) => DICTIONARIES[language]?.[key] || DICTIONARIES.EN[key] || key,
    [language]
  );

  const playTone = useCallback(
    (freq, duration = 0.06, gainPeak = 0.028) => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + duration);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.01);
      } catch {
        // Ignore audio context restriction errors
      }
    },
    [soundEnabled]
  );

  const playClick = useCallback(() => playTone(520, 0.055, 0.025), [playTone]);
  const playHover = useCallback(() => playTone(740, 0.035, 0.012), [playTone]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      toast(next ? "Atelier sound feedback enabled" : "Atelier sound muted");
      return next;
    });
  }, []);

  const openQuickView = useCallback((product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  const toggleCompare = useCallback((product) => {
    if (!product?._id) return;
    setCompareItems((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) {
        return prev.filter((p) => p._id !== product._id);
      }
      if (prev.length >= 3) {
        toast("Compare up to 3 pieces at a time");
        return prev;
      }
      toast.success(`Added ${product.productName} to compare`);
      return [...prev, product];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareItems([]), []);

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      language,
      setLanguage,
      formatPrice,
      t,
      currencies: CURRENCIES,
      languages: Object.keys(DICTIONARIES),
      soundEnabled,
      toggleSound,
      playClick,
      playHover,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      compareItems,
      toggleCompare,
      clearCompare,
    }),
    [
      currency,
      setCurrency,
      language,
      setLanguage,
      formatPrice,
      t,
      soundEnabled,
      toggleSound,
      playClick,
      playHover,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      compareItems,
      toggleCompare,
      clearCompare,
    ]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export const useLocale = () => useContext(LocaleContext);
