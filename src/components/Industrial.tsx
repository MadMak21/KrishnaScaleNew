import { CustomDiagram, OfferBanner } from "./OfferBanner";
import { ArrowRight, ArrowUpRight, MapPin, Phone, Truck, Weight, Ruler } from "lucide-react";
import { business, localized, pages, type Page } from "../lib/industrial";
import type { ProductData, ContactInfo } from "../store/adminStore";

export function Industrial({
  page,
  lang = "en",
  products,
  contact,
  onQuote,
}: {
  page: Page;
  lang?: "en" | "hi" | "gu";
  products: ProductData[];
  contact?: ContactInfo;
  onQuote?: (id: string) => void;
}) {
  const tr = localized(lang);
  const number = contact?.phoneDisplay || business.phone;
  const quote = tr(["Request a quote", "भाव पूछें", "ભાવ મેળવો"]);
  const actions = [
    {
      title: tr(["Heavy-duty scales", "हेवी ड्यूटी तराजू", "હેવી ડ્યુટી કાંટા"]),
      text: tr([
        "Platform, crane & hanging scales",
        "प्लेटफॉर्म, क्रेन और हैंगिंग स्केल",
        "પ્લેટફોર્મ, ક્રેન અને હેંગિંગ કાંટા",
      ]),
      Icon: Weight,
      href: pages.scales.path,
    },
    {
      title: tr(["Truck weighbridges", "ट्रक वेब्रिज", "ટ્રક વેબ્રિજ"]),
      text: tr([
        "Plant gates & transport yards",
        "प्लांट गेट और ट्रांसपोर्ट यार्ड",
        "પ્લાન્ટ ગેટ અને ટ્રાન્સપોર્ટ યાર્ડ",
      ]),
      Icon: Truck,
      href: pages.bridge.path,
    },
    {
      title: tr(["Custom scales", "कस्टम तराजू", "કસ્ટમ કાંટા"]),
      text: tr([
        "Built to your size and capacity",
        "आपके माप और क्षमता के अनुसार",
        "તમારા માપ અને ક્ષમતા મુજબ",
      ]),
      Icon: Ruler,
      href: pages.custom.path,
    },
  ];
  const enquiry = (id: string) =>
    onQuote
      ? {
          role: "button",
          tabIndex: 0,
          onClick: () => onQuote(id),
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onQuote(id);
            }
          },
        }
      : { href: "mailto:" + business.email };

  const crane = products.find((p) => p.slug === "heavy-duty");
  const tabletop = products.find((p) => p.slug === "table-top");
  const renderSlide = (offer: Page) => {
    const info = pages[offer];
    const project = {
      home: "bulk-project",
      bridge: "truck-project",
      custom: "custom-project",
      scales: "platform-project",
    }[offer];
    const Heading = offer === page ? "h1" : "h2";
    return (
      <section className={"mast " + offer + " " + (offer === "scales" ? "scale-mast" : "")}>
        {offer === "home" ? (
          <div className="showcase">
            <div className="studio">
              <a href={pages.scales.path} className="platform">
                <img
                  src="/platform-scale.webp"
                  alt={tr(["Platform scale", "प्लेटफॉर्म तराजू", "પ્લેટફોર્મ કાંટો"])}
                  fetchPriority="high"
                />
              </a>
              {crane && (
                <a href="/products/heavy-duty" className="hook">
                  <img
                    src={crane.img}
                    alt={tr([
                      crane.translations.en.name,
                      crane.translations.hi?.name,
                      crane.translations.gu?.name,
                    ])}
                  />
                </a>
              )}
              {tabletop && (
                <a href="/products/table-top" className="counter">
                  <img
                    src={tabletop.img}
                    alt={tr([
                      tabletop.translations.en.name,
                      tabletop.translations.hi?.name,
                      tabletop.translations.gu?.name,
                    ])}
                  />
                </a>
              )}
            </div>
          </div>
        ) : offer === "custom" ? (
          <CustomDiagram lang={lang} />
        ) : offer === "scales" && crane ? (
          <img className="mast-photo" src={crane.img} alt={crane.translations.en.name} />
        ) : (
          <img
            className="mast-photo"
            width="1440"
            height="960"
            src="/weighbridge-1440.webp"
            srcSet="/weighbridge-720.webp 720w, /weighbridge-1440.webp 1440w"
            sizes="(max-width:780px) 100vw, 65vw"
            fetchPriority={page === "home" ? "low" : "high"}
            alt="Illustration of a truck on an industrial weighbridge"
          />
        )}
        <div className="wrap">
          <div className="kicker">
            <span />
            {tr(["Bharuch, Gujarat", "भरूच, गुजरात", "ભરૂચ, ગુજરાત"])}
          </div>
          <Heading className="headline">
            {tr(info.heading)}
            <br />
            <em>{tr(info.second)}</em>
          </Heading>
          <p>{tr(info.intro)}</p>
          <div className="actions">
            <a {...enquiry(project)} className="action">
              {quote}
              <ArrowRight size={19} />
            </a>
            {page === "home" ? (
              <a className="action outline" href={offer === "home" ? "#explore" : info.path}>
                {offer === "home"
                  ? tr(["View products", "उत्पाद देखें", "ઉત્પાદનો જુઓ"])
                  : tr(["View details", "जानकारी देखें", "વિગતો જુઓ"])}
                <ArrowUpRight size={18} />
              </a>
            ) : (
              <a className="action outline" href={"tel:" + number.replace(/[^+0-9]/g, "")}>
                <Phone size={17} />
                {number}
              </a>
            )}
          </div>
        </div>
      </section>
    );
  };
  return (
    <main className="industrial">
      {page === "home" ? <OfferBanner lang={lang} renderSlide={renderSlide} /> : renderSlide(page)}
      {page === "home" ? (
        <div className="solutions">
          <div className="wrap">
            {actions.map(({ title, text, Icon, href }) => (
              <a key={href} href={href}>
                <Icon className="symbol" strokeWidth={1.65} />
                <div>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </div>
                <ArrowUpRight size={19} />
              </a>
            ))}
          </div>
        </div>
      ) : (
        <section className="guide wrap">
          <h2>
            {tr([
              "What to include in your enquiry",
              "पूछताछ में क्या लिखें",
              "પૂછપરછમાં શું લખવું",
            ])}
          </h2>
          <div>
            {pages[page].guide.map(([title, body], i) => (
              <article key={i}>
                <b>0{i + 1}</b>
                <h3>{tr(title)}</h3>
                <p>{tr(body)}</p>
              </article>
            ))}
          </div>
          <a className="text-link" href={page === "bridge" ? pages.scales.path : pages.bridge.path}>
            {actions[page === "bridge" ? 0 : 1].title} <ArrowRight size={16} />
          </a>
        </section>
      )}
      <section id="explore" className="catalogue">
        <div className="wrap">
          <div className="kicker">
            <span />
            {tr(["Product range", "हमारे उत्पाद", "અમારા ઉત્પાદનો"])}
          </div>
          <div className="split">
            <h2>{tr(["Weighing scales", "वजन के तराजू", "વજન કાંટા"])}</h2>
            <a className="text-link" {...enquiry("bulk-project")}>
              {tr(["Get bulk pricing", "थोक भाव पूछें", "જથ્થાબંધ ભાવ મેળવો"])}{" "}
              <ArrowRight size={17} />
            </a>
          </div>
          <div className="range">
            {products.map((p) => {
              const product = p.translations[lang] || p.translations.en;
              return (
                <a key={p.slug} className="model" href={"/products/" + encodeURIComponent(p.slug)}>
                  <div>
                    <img loading="lazy" width="240" height="200" src={p.img} alt={product.name} />
                  </div>
                  <section>
                    <span>{product.capacity}</span>
                    <h3>
                      {product.name.toLocaleLowerCase()} <ArrowUpRight size={18} />
                    </h3>
                  </section>
                </a>
              );
            })}
          </div>
        </div>
      </section>
      <section id="service" className="service">
        <div className="wrap">
          <div>
            <div className="kicker">
              <span />
              {tr(["After-sales service", "बिक्री के बाद सेवा", "વેચાણ પછીની સેવા"])}
            </div>
            <h2>
              {tr([
                "Repairs, calibration & AMC",
                "मरम्मत, कैलिब्रेशन और AMC",
                "રિપેર, કેલિબ્રેશન અને AMC",
              ])}
            </h2>
            <p>
              {tr([
                "For repairs or an annual maintenance contract, share your scale model, site address and the issue you’re seeing.",
                "मरम्मत या वार्षिक रखरखाव के लिए तराजू का मॉडल, साइट का पता और समस्या बताएं।",
                "રિપેર કે વાર્ષિક જાળવણી માટે કાંટાનું મોડેલ, સાઇટનું સરનામું અને સમસ્યા જણાવો.",
              ])}
            </p>
            <a className="action" {...enquiry("service")}>
              {tr(["Request service", "सर्विस के लिए संपर्क करें", "સર્વિસ માટે સંપર્ક કરો"])}
              <ArrowRight size={18} />
            </a>
          </div>
          <div id="location">
            <MapPin size={28} color="#ff843a" />
            <h3>{tr(["Based in Bharuch", "भरूच में हमारा कार्यालय", "ભરૂચમાં અમારી ઓફિસ"])}</h3>
            <p>
              {tr([
                "Serving industrial sites across Gujarat, including Bharuch, Ankleshwar, Dahej, Palej and Vadodara.",
                "भरूच, अंकलेश्वर, दहेज, पालेज और वडोदरा सहित पूरे गुजरात में औद्योगिक सेवा।",
                "ભરૂચ, અંકલેશ્વર, દહેજ, પાલેજ અને વડોદરા સહિત સમગ્ર ગુજરાતમાં ઔદ્યોગિક સેવા.",
              ])}
            </p>
            <a className="text-link" href={business.maps} target="_blank" rel="noopener noreferrer">
              {tr(["Google Maps", "गूगल मैप्स", "ગૂગલ મેપ્સ"])}
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
