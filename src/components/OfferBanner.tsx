import { useEffect, useState, useRef, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { localized } from "../lib/industrial";

const offers = [
  ["home", ["Products", "उत्पाद", "ઉત્પાદનો"]],
  ["bridge", ["Weighbridges", "वेब्रिज", "વેબ્રિજ"]],
  ["custom", ["Custom scales", "कस्टम तराजू", "કસ્ટમ કાંટા"]],
] as const;
type Offer = (typeof offers)[number][0];

export function OfferBanner({
  lang,
  renderSlide,
}: {
  lang: string;
  renderSlide: (offer: Offer) => ReactNode;
}) {
  const tr = localized(lang);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [hovering, setHovering] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const checkMotion = () => setPaused(motion.matches);
    const checkVisible = () => setReady(!document.hidden);
    checkMotion();
    checkVisible();
    motion.addEventListener("change", checkMotion);
    document.addEventListener("visibilitychange", checkVisible);
    return () => {
      motion.removeEventListener("change", checkMotion);
      document.removeEventListener("visibilitychange", checkVisible);
    };
  }, []);

  useEffect(() => {
    if (!ready || paused || hovering) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % offers.length), 6500);
    return () => window.clearInterval(timer);
  }, [ready, paused, hovering]);

  function select(index: number) {
    setActive((index + offers.length) % offers.length);
    setPaused(true);
  }

  return (
    <section
      className="offer-banner"
      aria-label={tr(["Weighing solutions", "तौल के विकल्प", "વજનના વિકલ્પો"])}
    >
      <div className="offer-controls wrap">
        {offers.map(([id, label], i) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === i}
            aria-controls={"offer-" + id}
            onClick={() => select(i)}
          >
            {tr([...label])}
          </button>
        ))}
        <button
          type="button"
          className="playback"
          aria-label={
            paused
              ? tr(["Play slideshow", "स्लाइड चलाएं", "સ્લાઇડ ચલાવો"])
              : tr(["Pause slideshow", "स्लाइड रोकें", "સ્લાઇડ રોકો"])
          }
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
      <div
        className="offers"
        aria-live={paused ? "polite" : "off"}
        onFocusCapture={() => setPaused(true)}
        onPointerOver={(e) => {
          if (e.pointerType === "mouse") setHovering((e.target as Element).closest("a") !== null);
        }}
        onPointerLeave={() => setHovering(false)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const dx = e.changedTouches[0].clientX - start.current.x;
          const dy = e.changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
            select(active + (dx < 0 ? 1 : -1));
        }}
      >
        {offers.map(([id], i) => (
          <div
            className="offer"
            key={id}
            id={"offer-" + id}
            inert={active !== i}
            aria-hidden={active !== i}
          >
            {renderSlide(id)}
          </div>
        ))}
      </div>
    </section>
  );
}

export function CustomDiagram({ lang }: { lang: string }) {
  const tr = localized(lang);
  return (
    <div className="showcase">
      <div className="studio diagram">
        <img
          src="/platform-scale.webp"
          alt={tr([
            "Custom platform scale options",
            "कस्टम प्लेटफॉर्म तराजू के विकल्प",
            "કસ્ટમ પ્લેટફોર્મ કાંટાના વિકલ્પો",
          ])}
        />
        <span>{tr(["Display height", "डिस्प्ले की ऊंचाई", "ડિસ્પ્લેની ઊંચાઈ"])}</span>
        <span>{tr(["Load capacity", "वजन क्षमता", "વજન ક્ષમતા"])}</span>
        <span>{tr(["Platform size", "प्लेटफॉर्म का माप", "પ્લેટફોર્મનું માપ"])}</span>
      </div>
    </div>
  );
}
