import "express-async-errors";
import express from "express";
import path from "path";
import fs from "fs";
import { pathToFileURL } from "url";
import cors from "cors";
import compression from "compression";
import { ENV } from "./config/env";
import { cookies, authMiddleware } from "./lib/auth";
import { getLegacyUploadsDir, getUploadsDir } from "./lib/paths";
import { csrfMiddleware } from "./middleware/csrf";
import Module from "module";

// Ensure server-side deps (like argon2) resolve even if NODE_PATH isn't set by PM2.
if (!process.env.NODE_PATH) {
  process.env.NODE_PATH = path.resolve(__dirname, "../server/node_modules");
  const modAny = Module as unknown as { _initPaths?: () => void };
  modAny._initPaths?.();
}

import userRoutes from "./routes/userRoutes";
import productRoutes from "./routes/productRoutes";
import commentRoutes from "./routes/commentRoutes";
import galleryRoutes from "./routes/galleryRoutes";
import blogRoutes from "./routes/blogRoutes";
import contentRoutes from "./routes/contentRoutes";
import mediaRoutes from "./routes/mediaRoutes";
import contactRoutes from "./routes/contactRoutes";
import newsletterRoutes from "./routes/newsletterRoutes";
import preLaunchReservationRoutes from "./routes/preLaunchReservationRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import authRoutes from "./routes/authRoutes";
import homepageRoutes from "./routes/homepageRoutes";
import worldCupCampaignRoutes from "./routes/worldCupCampaignRoutes";
import yaldaWheelEmailRoutes from "./routes/yaldaWheelEmailRoutes";
import communityRoutes from "./routes/communityRoutes";
import { db } from "./db";
import { blogPosts } from "./db/schema";
import { desc, eq } from "drizzle-orm";
import * as queries from "./db/queries";

// Periodic cleanup of expired sessions (once per hour)
setInterval(
  () => {
    queries
      .deleteExpiredSessions()
      .catch(err => console.error("cleanup expired sessions failed", err));
  },
  60 * 60 * 1000
);

const app = express();
// Frontend build output (Vite outDir is dist/public). Use __dirname so PM2 cwd doesn't matter.
const distPath = path.resolve(__dirname, "public");
// Keep in sync with multer destinations (middleware/upload*.ts)
const uploadsPathPrimary = getUploadsDir();
// Also serve any legacy path to avoid breaking already-uploaded assets
const uploadsPathSecondary = getLegacyUploadsDir();
const hasBuiltFrontend = fs.existsSync(path.join(distPath, "index.html"));
const isProduction = process.env.NODE_ENV === "production";
const isTsRuntime = path.extname(__filename) === ".ts"; // running via ts-node in dev
const ssrEntryPath = path.resolve(__dirname, "server", "entry-server.js");
const hasSsrEntry = fs.existsSync(ssrEntryPath);
if (isProduction && !ENV.FRONTEND_URL) {
  throw new Error(
    "FRONTEND_URL environment variable is required in production"
  );
}
const allowedOrigins = (ENV.FRONTEND_URL || "")
  .split(",")
  .map(o => o.trim())
  .filter(Boolean);
// Permit common performance-test origins to avoid noisy CORS failures
allowedOrigins.push("https://www.google.com", "https://gtmetrix.com");
if (!allowedOrigins.length) {
  allowedOrigins.push("http://localhost:5173", "http://localhost:3000");
}
// Always allow both apex and www versions if one is provided
const expandedOrigins = new Set<string>();
for (const origin of allowedOrigins) {
  expandedOrigins.add(origin);
  try {
    const url = new URL(origin);
    const host = url.host;
    if (url.hostname === "localhost") {
      expandedOrigins.add(`${url.protocol}//127.0.0.1${url.port ? `:${url.port}` : ""}`);
    } else if (url.hostname === "127.0.0.1") {
      expandedOrigins.add(`${url.protocol}//localhost${url.port ? `:${url.port}` : ""}`);
    }
    if (host.startsWith("www.")) {
      expandedOrigins.add(`${url.protocol}//${host.replace(/^www\\./, "")}`);
    } else {
      expandedOrigins.add(`${url.protocol}//www.${host}`);
    }
  } catch {
    // ignore invalid URLs in env
  }
}

app.set("trust proxy", 1);
app.use(compression());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow non-browser clients
      if (expandedOrigins.has(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin ${origin}`));
    },
    credentials: true,
  })
);
app.use(cookies);
app.use(csrfMiddleware);
// Serve static assets early, with caching (only if build exists)
if (hasBuiltFrontend) {
  app.use(
    express.static(distPath, {
      maxAge: "1y",
      immutable: true,
      index: false,
    })
  );
} else if (isProduction && !isTsRuntime) {
  // In production we expect a built frontend; fail fast for clearer diagnosis
  throw new Error(
    `Frontend build not found at ${distPath}. Did you run "pnpm build"?`
  );
} else {
  console.warn(
    `[dev] Frontend build not found at ${distPath}. Static middleware disabled; use Vite dev server for the client.`
  );
}
// serve uploaded assets (Render uses ephemeral FS; consider S3 if you need persistence)
const uploadStaticDirs = [uploadsPathPrimary, uploadsPathSecondary].filter(
  (dir, idx, arr) => arr.indexOf(dir) === idx
); // dedupe

for (const dir of uploadStaticDirs) {
  if (fs.existsSync(dir)) {
    app.use(
      "/uploads",
      express.static(dir, {
        maxAge: "7d",
        immutable: false,
      })
    );
  }
}
app.use(authMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/test", (req, res) => {
  res.json({ success: true });
});

app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/homepage", homepageRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/pre-launch-reservations", preLaunchReservationRoutes);
app.use("/api/world-cup-campaign", worldCupCampaignRoutes);
app.use("/api/yalda-wheel-email", yaldaWheelEmailRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);

// Periodic cleanup of expired sessions/tokens (once per hour best-effort)
let lastCleanup = 0;
app.use((_req, _res, next) => {
  const now = Date.now();
  if (now - lastCleanup > 60 * 60 * 1000) {
    lastCleanup = now;
    queries
      .deleteExpiredSessions()
      .catch(err => console.error("cleanup expired sessions failed", err));
  }
  next();
});

// --------------------
// robots.txt
// --------------------
app.get("/robots.txt", (_req, res) => {
  const base = (ENV.FRONTEND_URL || "http://localhost:5173").replace(
    /\/+$/,
    ""
  );
  res.type("text/plain").send(`User-agent: *
Allow: /
Sitemap: ${base}/sitemap.xml
`);
});

// --------------------
// sitemap.xml (simple)
// --------------------
app.get("/sitemap.xml", async (_req, res) => {
  try {
    const base = (ENV.FRONTEND_URL || "http://localhost:5173")
      .replace(/\/+$/, "")
      .replace(/^(https?:\/\/)www\./i, "$1");

    const locales = ["en", "fa", "ps"] as const;
    const staticUrls = [
      "",
      "/blog",
      "/products",
      "/about",
      "/contact",
      "/gallery",
      "/world-cup-prediction",
      "/world-cup-prediction/terms",
      "/faq",
      "/privacy",
      "/terms",
      "/help",
    ];

    const blogList = await db
      .select({
        slug: blogPosts.slug,
        updatedAt: blogPosts.updatedAt,
        publishedAt: blogPosts.publishedAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt));

    type UrlEntry = {
      loc: string;
      path: string;
      locale: (typeof locales)[number];
      changefreq: string;
      priority: string;
      lastmod?: string;
    };

    const localizedPath = (path: string, locale: (typeof locales)[number]) =>
      `/${locale}${path}`;

    const expandLocales = (
      path: string,
      details: Omit<UrlEntry, "loc" | "path" | "locale">
    ): UrlEntry[] =>
      locales.map(locale => ({
        ...details,
        path,
        locale,
        loc: `${base}${localizedPath(path, locale)}`,
      }));

    const urls: UrlEntry[] = [
      ...staticUrls.flatMap(path => expandLocales(path, {
        changefreq: "weekly",
        priority: path === "" ? "1.0" : "0.6",
      })),
      ...blogList.flatMap(post => expandLocales(`/blog/${post.slug}`, {
        lastmod: (
          post.updatedAt ||
          post.publishedAt ||
          new Date()
        ).toISOString(),
        changefreq: "weekly",
        priority: "0.7",
      })),
    ];

    const escapeXml = (str: string) =>
      str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    u =>
      `<url><loc>${escapeXml(u.loc)}</loc>${locales
        .map(
          locale =>
            `<xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(
              `${base}${localizedPath(u.path, locale)}`
            )}" />`
        )
        .join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(
        `${base}${localizedPath(u.path, "en")}`
      )}" />${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
  )
  .join("")}
</urlset>`;

    res.type("application/xml").send(xml);
  } catch (err) {
    console.error("sitemap generation failed", err);
    res.status(500).send("<!-- sitemap error -->");
  }
});

type SsrRenderResult = {
  appHtml: string;
  dehydratedState: unknown;
  head: {
    title: string;
    tags: string;
    lang?: string;
    dir?: string;
  };
};

type SsrModule = {
  render: (
    url: string,
    options: { apiOrigin: string; baseUrl: string; cookie?: string }
  ) => Promise<SsrRenderResult>;
};

let ssrModulePromise: Promise<SsrModule> | null = null;

function getSsrModule() {
  if (!ssrModulePromise) {
    ssrModulePromise = import(
      pathToFileURL(ssrEntryPath).href
    ) as Promise<SsrModule>;
  }
  return ssrModulePromise;
}

function getPublicBaseUrl(req: express.Request) {
  const configured = (ENV.FRONTEND_URL || "")
    .split(",")
    .map(value => value.trim())
    .find(Boolean);
  // Use one stable public host for canonicals, Open Graph URLs, and sitemap
  // entries, regardless of which host Google used to reach the page.
  if (configured) {
    return configured
      .replace(/\/+$/, "")
      .replace(/^(https?:\/\/)www\./i, "$1");
  }
  const host = req.get("host")?.replace(/^www\./i, "");
  return `${req.protocol}://${host}`;
}

function injectSsrIntoTemplate(template: string, result: SsrRenderResult) {
  const stateJson = JSON.stringify(result.dehydratedState).replace(
    /</g,
    "\\u003c"
  );

  return template
    .replace(
      /<html\b[^>]*>/,
      `<html lang="${result.head.lang || "en"}" dir="${result.head.dir || "ltr"}">`
    )
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${result.head.title}</title>`)
    .replace("</head>", `    ${result.head.tags}\n  </head>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root">${result.appHtml}</div>\n    <script>window.__REACT_QUERY_STATE__=${stateJson};</script>`
    );
}

// Serve built client assets in production (only if build exists)
if (ENV.NODE_ENV === "production" && hasBuiltFrontend) {
  app.get(/.*/, async (req, res, next) => {
    const indexPath = path.join(distPath, "index.html");
    const isDashboard =
      req.path === "/dashboard" || req.path.startsWith("/dashboard/");

    if (isDashboard || !hasSsrEntry) {
      return res.sendFile(indexPath);
    }

    try {
      const template = await fs.promises.readFile(indexPath, "utf8");
      const { render } = await getSsrModule();
      const result = await render(req.originalUrl, {
        apiOrigin: `http://127.0.0.1:${ENV.PORT || 3001}`,
        baseUrl: getPublicBaseUrl(req),
        cookie: req.headers.cookie,
      });

      res
        .status(200)
        .type("html")
        .set("Cache-Control", "public, max-age=60, stale-while-revalidate=300")
        .send(injectSsrIntoTemplate(template, result));
    } catch (error) {
      console.error("SSR failed; serving client shell", error);
      return res.sendFile(indexPath, err => {
        if (err) next(err);
      });
    }
  });
}
if (ENV.NODE_ENV === "development") {
  console.log("Hey donkey, you are developing I mean in development mode!");
}
app.listen(ENV.PORT, () =>
  console.log("Server is up and running on port:", ENV.PORT)
);
