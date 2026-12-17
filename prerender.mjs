import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createServer } from "vite";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Render public pages at build time without depending on a running database.
const server = await createServer({
  configFile: false,
  resolve: { alias: { "@": resolve("src") } },
  esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { business: b, pages } = await server.ssrLoadModule("/src/lib/industrial.ts");
  const { Industrial } = await server.ssrLoadModule("/src/components/Industrial.tsx");
  const { products } = await server.ssrLoadModule("/src/lib/data.ts");
  const manifest = JSON.parse(await readFile("dist/.vite/manifest.json", "utf8"));
  for (const p of products) {
    const image = manifest[p.img.slice(1)];
    if (!image) throw new Error("Missing catalogue image " + p.img);
    p.img = "/" + image.file;
  }
  const base = await readFile("dist/index.html", "utf8");
  const esc = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const localBusiness = {
    "@type": "LocalBusiness",
    "@id": b.origin + "/#business",
    name: "Krishna Scale",
    url: b.origin + "/",
    telephone: b.phone,
    email: b.email,
    areaServed: ["Bharuch", "Dahej", "Ankleshwar", "Palej", "Vadodara", "Gujarat"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "A/4-2 Aatmiya Nagar, Opposite KGM School, Zadeshwar",
      addressLocality: "Bharuch",
      addressRegion: "Gujarat",
      postalCode: "392011",
      addressCountry: "IN",
    },
    hasMap: b.maps,
  };
  const links = [];
  async function emit({ path, title, description }, body, img, entity) {
    const url = b.origin + path;
    const graph = [localBusiness];
    if (entity) graph.push({ ...entity, url, description });
    const head = [
      "<title>" + esc(title) + "</title>",
      '<meta name="description" content="' + esc(description) + '">',
      '<link rel="canonical" href="' + url + '">',
      ...Object.entries({
        title,
        description,
        url,
        image: b.origin + img,
        type: "website",
        site_name: "Krishna Scale",
      }).map(([k, v]) => '<meta property="og:' + k + '" content="' + esc(v) + '">'),
      '<meta name="twitter:card" content="summary_large_image">',
      '<script type="application/ld+json">' +
        JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll(
          "<",
          "\\u003c",
        ) +
        "</script>",
    ].join("\n");
    const markup =
      '<header class="top"><div class="wrap"><a class="brand" href="/">KRISHNA SCALE</a><a href="tel:+' +
      b.whatsapp +
      '">' +
      b.phone +
      "</a></div></header>" +
      body +
      '<footer class="foot" id="contact"><div class="wrap"><a href="mailto:' +
      b.email +
      '">' +
      b.email +
      "</a></div></footer>";
    const html = base
      .replace("<title>Krishna Scale</title>", () => head)
      .replace('<div id="root"></div>', () => '<div id="root">' + markup + "</div>");
    await writeFile("dist" + (path === "/" ? "/index" : path) + ".html", html);
    links.push(url);
  }
  for (const [page, info] of Object.entries(pages)) {
    const image =
      page === "home"
        ? "/platform-scale.webp"
        : page === "scales"
          ? products.find((p) => p.slug === "heavy-duty").img
          : "/weighbridge-1440.webp";
    await emit(
      info,
      renderToStaticMarkup(h(Industrial, { page, products })),
      image,
      page === "home"
        ? null
        : {
            "@type": "Service",
            name: info.heading[0],
            provider: { "@id": localBusiness["@id"] },
            areaServed: "Gujarat",
          },
    );
  }
  await mkdir("dist/products", { recursive: true });
  for (const p of products) {
    const info = p.translations.en;
    const name = info.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) + " Scale";
    const title = name.replace("Scale Scale", "Scale") + " " + info.capacity + " | Krishna Scale";
    const body = h(
      "main",
      { className: "wrap py-12" },
      h("a", { href: "/#explore" }, "All products"),
      h("h1", { className: "text-4xl" }, info.name),
      h("p", null, info.capacity),
      h("img", { src: p.img, alt: info.name, width: 320 }),
      h("p", null, info.description),
      h(
        "ul",
        null,
        info.features.map((f) => h("li", { key: f }, f)),
      ),
    );
    await emit(
      { path: "/products/" + p.slug, title, description: info.description },
      renderToStaticMarkup(body),
      p.img,
      { "@type": "WebPage", name: title },
    );
  }
  const privateShell = base.replace(
    "<title>Krishna Scale</title>",
    '<title>Krishna Scale</title><meta name="robots" content="noindex">',
  );
  await writeFile("dist/admin.html", privateShell);
  await writeFile("dist/app.html", privateShell);
  await writeFile(
    "dist/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      links.map((url) => "  <url><loc>" + url + "</loc></url>").join("\n") +
      "\n</urlset>\n",
  );
  console.log("Rendered " + links.length + " public pages");
} finally {
  await server.close();
}
