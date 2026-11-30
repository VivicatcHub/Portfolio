// Post-build SEO step: writes one static HTML entry per public route (with its
// own title, description, canonical URL, Open Graph tags, JSON-LD and a crawlable
// text fallback inside #root) plus sitemap.xml.
// React's createRoot replaces the fallback markup as soon as the app boots.

const fs = require("fs");
const path = require("path");

const SITE = "https://guinet-valentin.vercel.app";
const OWNER = "Valentin Guinet";
const BUILD = path.join(__dirname, "..", "build");
const data = require("../public/locales/data.json");

const template = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const plain = (text) =>
  String(text || "")
    .replace(/\*\*|__|`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

const summary = (text, max = 160) => {
  const clean = plain(text);
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

const absolute = (url) =>
  !url ? null : /^https?:\/\//.test(url) ? url : `${SITE}${url}`;

const DEFAULT_IMAGE = `${SITE}/images/portfolio-pro.png`;
const DEFAULT_DESCRIPTION =
  "Portfolio of Valentin Guinet (Vivicaty), Epitech student and developer: websites, video games and useful software, most of them written without AI.";

const replaceTag = (html, pattern, replacement) => {
  if (!pattern.test(html)) throw new Error(`SEO tag not found: ${pattern}`);
  return html.replace(pattern, replacement);
};

const render = ({
  route,
  canonical,
  title,
  description,
  image,
  jsonLd,
  body,
}) => {
  const url = `${SITE}${canonical}`;
  const desc = escapeHtml(description);
  let html = template;
  html = replaceTag(
    html,
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(title)}</title>`,
  );
  html = replaceTag(
    html,
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${desc}"/>`,
  );
  html = replaceTag(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${url}"/>`,
  );
  html = replaceTag(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(title)}"/>`,
  );
  html = replaceTag(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${desc}"/>`,
  );
  html = replaceTag(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${url}"/>`,
  );
  html = replaceTag(
    html,
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeHtml(image || DEFAULT_IMAGE)}"/>`,
  );
  if (jsonLd) {
    const json = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
    html = html.replace(
      "</head>",
      `<script type="application/ld+json">${json}</script></head>`,
    );
  }
  if (body)
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${body}</div>`,
    );

  const target =
    route === "/"
      ? path.join(BUILD, "index.html")
      : path.join(BUILD, route, "index.html");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
};

// ---- collect projects ------------------------------------------------------

const projects = [];
const bundles = [];
for (const group of data.projects || []) {
  for (const item of group.items || []) {
    if (item.subProjects) {
      bundles.push({ ...item, category: group.category });
      for (const sub of item.subProjects)
        projects.push({ ...sub, category: group.category, bundle: item });
    } else {
      projects.push({ ...item, category: group.category });
    }
  }
}

const proUrl = (project) => `/pro/project/${project.id}`;
const bundleUrl = (bundle) => `/pro/projects/${bundle.id}`;

const personRef = { "@id": `${SITE}/#person` };
const link = (href, text) =>
  `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
const projectList = (items) =>
  `<ul>${items
    .map(
      (p) =>
        `<li>${link(p.subProjects ? bundleUrl(p) : proUrl(p), p.name)}${p.description ? ` — ${escapeHtml(summary(p.description, 140))}` : ""}</li>`,
    )
    .join("")}</ul>`;

const topLevel = (data.projects || []).flatMap((g) => g.items || []);
const homeBody = `<header><h1>${OWNER}</h1><p>${escapeHtml(DEFAULT_DESCRIPTION)}</p></header>
<nav>${link("/pro", "Portfolio")} · ${link("/pro/experiences", "Experience")} · ${link("/pro/projects", "Projects")} · ${link("/pro/skills", "Skills")} · ${link("/pro/contact", "Contact")}</nav>
<section><h2>Projects</h2>${projectList(topLevel)}</section>`;

// ---- pages -----------------------------------------------------------------

const sitemap = [];
const page = (options, { indexed = true, priority = "0.5" } = {}) => {
  render(options);
  if (indexed) sitemap.push({ loc: `${SITE}${options.canonical}`, priority });
};

page(
  {
    route: "/",
    canonical: "/",
    title: `${OWNER} — Developer portfolio`,
    description: DEFAULT_DESCRIPTION,
    body: homeBody,
  },
  { priority: "1.0" },
);
page(
  {
    route: "/pro",
    canonical: "/pro",
    title: `${OWNER} — Portfolio`,
    description: DEFAULT_DESCRIPTION,
    body: homeBody,
  },
  { priority: "1.0" },
);

const sections = [
  [
    "experiences",
    "Experience",
    `Professional and school experience of ${OWNER}: internships, Epitech and the skills gained along the way.`,
  ],
  [
    "projects",
    "Projects",
    `All projects by ${OWNER}: websites, video games, tools and Epitech projects, with their stack and source code.`,
  ],
  [
    "skills",
    "Skills",
    `Languages, frameworks and tools used by ${OWNER}, and the projects that use each of them.`,
  ],
  ["contact", "Contact", `Contact ${OWNER}: email, GitHub and LinkedIn.`],
];
for (const [slug, label, description] of sections) {
  page(
    {
      route: `/pro/${slug}`,
      canonical: `/pro/${slug}`,
      title: `${label} — ${OWNER}`,
      description,
      body: `<h1>${label} — ${OWNER}</h1><p>${escapeHtml(description)}</p>${slug === "projects" ? projectList(topLevel) : ""}<p>${link("/pro", OWNER)}</p>`,
    },
    { priority: "0.8" },
  );
}

for (const project of projects) {
  const canonical = proUrl(project);
  const description = summary(
    project.description || `${project.name}, a project by ${OWNER}.`,
  );
  const image = absolute(project.cover || (project.images || [])[0]);
  const live =
    project.link && /^https?:\/\//.test(project.link) ? project.link : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": project.github ? "SoftwareSourceCode" : "CreativeWork",
    name: project.name,
    description: plain(project.description) || undefined,
    url: `${SITE}${canonical}`,
    image: image || undefined,
    author: personRef,
    creator: personRef,
    codeRepository: project.github || undefined,
    sameAs: live || undefined,
    keywords:
      Object.values(project.stack || {})
        .flat()
        .map(plain)
        .join(", ") || undefined,
  };
  const body = `<article><h1>${escapeHtml(project.name)}</h1>
<p>${escapeHtml(project.category)} — by ${link("/pro", OWNER)}</p>
${project.description ? `<p>${escapeHtml(plain(project.description))}</p>` : ""}
${project.github ? `<p>${link(project.github, "Source code on GitHub")}</p>` : ""}
${live ? `<p>${link(live, "Live version")}</p>` : ""}</article>`;
  const options = {
    canonical,
    title: `${project.name} — ${OWNER}`,
    description,
    image,
    jsonLd,
    body,
  };
  page(
    { ...options, route: canonical },
    { priority: project.important ? "0.8" : "0.6" },
  );
  // Dev (VS Code) twin of the same page: served as static HTML too, but
  // pointing its canonical at the /pro page so Google keeps a single result.
  render({ ...options, route: `/project/${project.id}` });
}

for (const bundle of bundles) {
  const canonical = bundleUrl(bundle);
  const description = summary(
    `${bundle.name} by ${OWNER}: ${bundle.subProjects.map((s) => s.name).join(", ")}.`,
  );
  const options = {
    canonical,
    title: `${bundle.name} — ${OWNER}`,
    description,
    body: `<h1>${escapeHtml(bundle.name)}</h1><p>${escapeHtml(bundle.category)} — by ${link("/pro", OWNER)}</p>${projectList(bundle.subProjects)}`,
  };
  page({ ...options, route: canonical }, { priority: "0.6" });
  render({ ...options, route: `/projects/${bundle.id}` });
}

// ---- sitemap (robots.txt lives in public/) ---------------------------------

fs.writeFileSync(
  path.join(BUILD, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((u) => `  <url><loc>${u.loc}</loc><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>
`,
);

console.log(
  `SEO: ${sitemap.length} URLs in sitemap.xml, static pages written.`,
);
