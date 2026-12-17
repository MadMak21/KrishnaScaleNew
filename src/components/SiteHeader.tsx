import { useTranslation } from "react-i18next";
import { useAdminStore } from "../store/adminStore";
import { Navigation } from "./Navigation";

export function SiteHeader() {
  const { i18n } = useTranslation();
  const phone = useAdminStore((s) => s.settings.contactInfo.phoneDisplay);
  return (
    <Navigation
      path={location.pathname}
      phone={phone || undefined}
      lang={i18n.language}
      onLanguage={(lang) => void i18n.changeLanguage(lang)}
    />
  );
}
