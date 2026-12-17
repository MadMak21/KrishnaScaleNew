import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Menu, X, ChevronDown, Globe2 } from "lucide-react";
import { localized, pages } from "../lib/industrial";

export function SiteHeader() {
  const { i18n } = useTranslation();
  const tr = localized(i18n.language);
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
            ["/#service", tr(["Service", "सर्विस", "સર્વિસ"])],
            ["/#contact", tr(["Contact", "संपर्क", "સંપર્ક"])],
          ].map(([href, text]) => (
            <a
              href={href}
              key={href}
              aria-current={location.pathname === href ? "page" : undefined}
            >
              {text}
            </a>
          ))}
        </nav>
        <label className="language">
          <Globe2 size={16} />
          <select
            aria-label="Language"
            value={i18n.language}
            onChange={(e) => {
              void i18n.changeLanguage(e.target.value);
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
