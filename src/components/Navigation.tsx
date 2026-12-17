import { useState } from "react";
import { Menu, X, ChevronDown, Globe2 } from "lucide-react";
import { business, localized, pages } from "../lib/industrial";

export function Navigation({
  path,
  lang = "en",
  phone = business.phone,
  onLanguage,
}: {
  path: string;
  lang?: string;
  phone?: string;
  onLanguage?: (lang: string) => void;
}) {
  const tr = localized(lang);
  const [open, setOpen] = useState(false);
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="wrap">
        <a href="/" className="brand" aria-label="Krishna Scale home">
          <svg viewBox="0 0 44 40" width="40" height="40" aria-hidden="true">
            <path fill="#ff762b" d="M2 3h9v34H2zm12 15L27 3h12L23 20l16 17H27L14 23z" />
            <path fill="currentColor" d="M28 20l4-4h10v8H32z" />
          </svg>
          <span>
            KRISHNA <b>SCALE</b>
          </span>
        </a>
        <nav id="nav" className={open ? "opened" : ""} onClick={() => setOpen(false)}>
          {[
            ["/#explore", tr(["Products", "उत्पाद", "ઉત્પાદનો"])],
            [
              pages.scales.path,
              tr(["Heavy-duty scales", "हेवी ड्यूटी तराजू", "હેવી ડ્યુટી કાંટા"]),
            ],
            [pages.bridge.path, tr(["Weighbridges", "वेब्रिज", "વેબ્રિજ"])],
            [pages.custom.path, tr(["Custom scales", "कस्टम तराजू", "કસ્ટમ કાંટા"])],
            ["/#service", tr(["Service", "सर्विस", "સર્વિસ"])],
            ["/#contact", tr(["Contact", "संपर्क", "સંપર્ક"])],
          ].map(([href, text]) => (
            <a href={href} key={href} aria-current={path === href ? "page" : undefined}>
              {text}
            </a>
          ))}
        </nav>
        <a className="header-phone" href={"tel:" + phone.replace(/[^+0-9]/g, "")}>
          {phone}
        </a>
        <label className="language">
          <Globe2 size={16} />
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => {
              onLanguage?.(e.target.value);
              setOpen(false);
            }}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="gu">ગુજરાતી</option>
          </select>
          <ChevronDown size={14} />
        </label>
        <button
          type="button"
          className="menu"
          aria-controls="nav"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
