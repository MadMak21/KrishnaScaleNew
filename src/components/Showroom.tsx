import { useTranslation } from "react-i18next";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { Industrial } from "./Industrial";
import { useAdminStore } from "@/store/adminStore";
import type { Page } from "@/lib/industrial";

export function Showroom({ page }: { page: Page }) {
  const { settings, openInquiry } = useAdminStore();
  const { i18n, t } = useTranslation();
  const products = settings.products.filter((p) => settings.visibleProducts.includes(p.slug));
  const slides = settings.bannerSlides?.filter((s) => s.image || s.text);
  return (
    <>
      <SiteHeader />
      <Industrial
        page={page}
        products={products}
        contact={settings.contactInfo}
        lang={i18n.language as "en" | "hi" | "gu"}
        onQuote={openInquiry}
      />
      {!!slides?.length && (
        <div className="strap wrap">
          {slides.map((s, i) => (
            <span key={i}>
              {s.image && <img src={s.image} loading="lazy" alt="" />}
              {t(s.text)}
            </span>
          ))}
        </div>
      )}
      <SiteFooter />
    </>
  );
}
