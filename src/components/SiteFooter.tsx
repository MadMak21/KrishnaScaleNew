import { useTranslation } from "react-i18next";
import { useAdminStore } from "@/store/adminStore";
import { business, pages } from "@/lib/industrial";
export function SiteFooter() {
  const { t } = useTranslation();
  const contact = useAdminStore((s) => s.settings.contactInfo);
  const phone = contact.phoneDisplay || business.phone;
  return (
    <footer className="foot" id="contact">
      <div className="wrap">
        <div>
          <h3>{t("KRISHNA SCALE")}</h3>
          <a href={business.maps} target="_blank" rel="noopener noreferrer">
            {t("A/4-2 Aatmiya Nagar, Opposite KGM School")}
            <br />
            {t("Zadeshwar, Bharuch 392011")}, {t("Gujarat, India")}
          </a>
        </div>
        <div>
          <h3>{t("PRODUCTS")}</h3>
          <a href={pages.bridge.path}>{t("Weighbridges")}</a>
          <a href={pages.scales.path}>
            {t("Platform Scales")} / {t("Crane Scales")}
          </a>
        </div>
        <div>
          <h3>{t("CONTACT US")}</h3>
          <a href={"tel:" + phone.replace(/[^+0-9]/g, "")}>{phone}</a>
          <a href={"mailto:" + contact.inquiryEmail}>{contact.inquiryEmail}</a>
        </div>
      </div>
      <div className="wrap copyright">© {new Date().getFullYear()} Krishna Scale</div>
    </footer>
  );
}
