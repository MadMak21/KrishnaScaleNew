import { useEffect, useRef } from "react";
import { Mail, MessageCircle, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAdminStore } from "@/store/adminStore";
import { business, localized, projects } from "@/lib/industrial";

export function InquiryModal() {
  const { settings, isInquiryOpen, inquiryProductSlug, closeInquiry } = useAdminStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const { i18n } = useTranslation();
  const tr = localized(i18n.language);
  useEffect(() => {
    if (!isInquiryOpen) return;
    const modal = dialog.current!;
    modal.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      modal.close();
      document.body.style.overflow = previous;
    };
  }, [isInquiryOpen]);
  if (!isInquiryOpen) return null;
  const contact = settings.contactInfo;
  const products = settings.products.filter((p) => settings.visibleProducts.includes(p.slug));
  const options = [
    ...projects,
    ...products.map((p) => ({
      id: p.slug,
      name: [p.translations.en.name, p.translations.hi?.name, p.translations.gu?.name],
    })),
    { id: "others", name: ["Other", "अन्य", "અન્ય"] },
  ];

  function draft(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const item = options.find((o) => o.id === data.get("project"))?.name[0];
    const message = [
      "Hello Krishna Scale,",
      "I would like a quote for " + item + ".",
      ...["Name", "Phone", "Company", "Site", "Requirements"].map((k) =>
        data.get(k) ? k + " — " + data.get(k) : "",
      ),
    ]
      .filter(Boolean)
      .join("\n");
    const sendVia = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (sendVia === "whatsapp") {
      window.open(
        "https://wa.me/" +
          (contact.whatsappNumber || business.whatsapp) +
          "?text=" +
          encodeURIComponent(message),
        "_blank",
        "noopener,noreferrer",
      );
    } else {
      window.location.href =
        "mailto:" +
        contact.inquiryEmail +
        "?subject=" +
        encodeURIComponent("Quotation request — " + item) +
        "&body=" +
        encodeURIComponent(message);
    }
  }
  return (
    <dialog className="quote" ref={dialog} onCancel={closeInquiry} aria-labelledby="quote-title">
      <form onSubmit={draft}>
        <div className="flex justify-between items-center">
          <h2 id="quote-title">{tr(["Request a quote", "भाव पूछें", "ભાવ મેળવો"])}</h2>
          <button type="button" aria-label="Close" onClick={closeInquiry}>
            <X />
          </button>
        </div>
        <label>
          {tr(["Product or service", "उत्पाद या सेवा", "ઉત્પાદન કે સર્વિસ"])}
          <select required name="project" defaultValue={inquiryProductSlug || "bulk-project"}>
            {options.map((o) => (
              <option value={o.id} key={o.id}>
                {tr(o.name)}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            {tr(["Your name", "नाम", "નામ"])} *
            <input required autoComplete="name" maxLength={75} name="Name" />
          </label>
          <label>
            {tr(["Phone", "फोन", "ફોન"])} *
            <input
              name="Phone"
              type="tel"
              autoComplete="tel"
              required
              minLength={7}
              maxLength={22}
            />
          </label>
          <label>
            {tr(["Company", "कंपनी", "કંપની"])}
            <input name="Company" maxLength={90} autoComplete="organization" />
          </label>
          <label>
            {tr(["Site location", "साइट का स्थान", "સાઇટનું સ્થળ"])}
            <input name="Site" maxLength={90} />
          </label>
        </div>
        <label>
          {tr(["Requirements", "आवश्यकताएं", "જરૂરિયાતો"])}
          <textarea
            name="Requirements"
            rows={3}
            maxLength={600}
            placeholder={tr([
              "Capacity, vehicle or platform size, quantity and delivery date",
              "क्षमता, वाहन या प्लेटफॉर्म का आकार, संख्या और डिलीवरी की तारीख",
              "ક્ષમતા, વાહન કે પ્લેટફોર્મનું માપ, સંખ્યા અને ડિલિવરી તારીખ",
            ])}
          />
        </label>
        <p>
          {tr([
            "Review and send the draft in your email app or WhatsApp.",
            "ईमेल ऐप या WhatsApp में संदेश जांचकर भेजें।",
            "ઈમેલ એપ કે WhatsAppમાં સંદેશ તપાસીને મોકલો.",
          ])}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button className="action" type="submit" value="email">
            <Mail size={18} />
            Email
          </button>
          <button className="action outline" type="submit" value="whatsapp">
            <MessageCircle size={18} />
            WhatsApp
          </button>
        </div>
        <a href={"mailto:" + contact.inquiryEmail}>{contact.inquiryEmail}</a>
      </form>
    </dialog>
  );
}
