import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";

const router: IRouter = Router();

const BASE_URL = "https://botnabulbe.store";
const TODAY = new Date().toISOString().split("T")[0];

const STATIC_URLS: Array<{ loc: string; changefreq: string; priority: string }> = [
  { loc: "/", changefreq: "daily", priority: "1.0" },
  { loc: "/products", changefreq: "daily", priority: "0.9" },
  { loc: "/privacy", changefreq: "monthly", priority: "0.3" },
  { loc: "/oferta", changefreq: "monthly", priority: "0.3" },
  { loc: "/refund", changefreq: "monthly", priority: "0.3" },
];

router.get("/sitemap.xml", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable);

  const urls = [
    ...STATIC_URLS.map(
      (u) => `  <url>
    <loc>${BASE_URL}${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    ),
    ...products.map(
      (p) => `  <url>
    <loc>${BASE_URL}/products/${p.id}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml");
  res.send(xml);
});

export default router;
