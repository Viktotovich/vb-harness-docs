// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 V and Bruno LLC
//
// Builds the docs pages from the harness repository, so the site never drifts from the README:
//   node scripts/import.mjs ../vb-harness-for-agentic-building
// It splits the README into pages, brings in the cookbook and the decisions log, copies the images, and rewrites
// links: README anchors point at the page that now holds the section, and repository files point at GitHub.
// Pages written here carry a "generated" comment; edit the harness repository, not them.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { join, dirname, relative, posix } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_URL = "https://github.com/V-and-Bruno/vb-harness-for-agentic-building";
const harness = process.argv[2];
if (!harness) { console.error("usage: node scripts/import.mjs <path to vb-harness-for-agentic-building>"); process.exit(1); }
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "src", "content", "docs");
const assets = join(root, "src", "assets", "media");
const pub = join(root, "public", "media");

// Which README sections make which page, in sidebar order within each group.
const PAGES = [
  { slug: "start/build-a-website", title: "Never coded? Build your own website", sections: ["Never coded? Build your own website"] },
  { slug: "start/fastest-path", title: "Fastest path", sections: ["Fastest path"] },
  { slug: "start/how-it-works", title: "How it works", sections: ["How it works"] },
  { slug: "start/install", title: "Install", sections: ["Requirements", "Install"] },
  { slug: "start/the-app", title: "Quick start: the app", sections: ["Quick start: the app"] },
  { slug: "start/the-command-line", title: "Quick start: the command line", sections: ["Quick start: the command line"] },
  { slug: "guides/projects", title: "Projects and workspaces", sections: ["Projects and workspaces"] },
  { slug: "guides/assistants", title: "Assistants: Claude, GPT, Gemini and OpenCode", sections: ["Assistants: Claude, GPT, Gemini and OpenCode"] },
  { slug: "guides/taskmaster", title: "Taskmaster", sections: ["Taskmaster: a notepad you and your AI sessions share"] },
  { slug: "guides/skills-and-tools", title: "Skills, tool servers and long chats", sections: ["Skills, tool servers and long chats"] },
  { slug: "guides/progress", title: "Points, levels and milestones", sections: ["Points, levels and milestones"] },
  { slug: "guides/help-and-shortcuts", title: "Help, settings and shortcuts", sections: ["Help, settings and shortcuts"] },
  { slug: "guides/phone", title: "Use it on your phone", sections: ["Use it from your phone (LAN mode)", "Run it on an Android phone"] },
  { slug: "guides/understanding-a-run", title: "Understanding a run", sections: ["Understanding a run"] },
  { slug: "guides/figma", title: "Building from a Figma design", sections: ["Building from a Figma design"] },
  { slug: "guides/websites-with-vb-scoot", title: "Websites with VB Scoot", sections: ["Websites with VB Scoot"] },
  { slug: "guides/configuration", title: "Configuration", sections: ["Configuration"] },
  { slug: "guides/choosing-a-model", title: "Choosing and checking a model", sections: ["Choosing and checking a model"],
    alsoHere: "How local models have done on the harness so far: [How much more reliable is it?](/concepts/how-much-more-reliable/)" },
  { slug: "guides/using-with-claude", title: "Using with Claude", sections: ["Using with Claude"] },
  { slug: "guides/troubleshooting", title: "Troubleshooting", sections: ["Troubleshooting"] },
  { slug: "concepts/safety-model", title: "Safety model", sections: ["Safety model"] },
  { slug: "concepts/evaluation", title: "Evaluation", sections: ["Evaluation"] },
  { slug: "concepts/limitations", title: "Limitations", sections: ["Limitations"] },
  { slug: "concepts/why-typescript", title: "Why TypeScript", sections: ["Why TypeScript"] },
  { slug: "concepts/rewarding", title: "Making work as rewarding as it can be", sections: ["Making work as rewarding as it can be"] },
  { slug: "project/development", title: "Development and license", sections: ["Development", "License"] },
  { slug: "project/disclaimer", title: "Disclaimer", sections: ["Disclaimer"] }
];
const FILES = [
  { slug: "guides/add-ons", title: "Add-ons", file: "docs/add-ons.md", order: 10.5 },
  { slug: "cookbook/tidewater-clay-vb-scoot", title: "A pottery studio site with VB Scoot", file: "docs/cookbook/tidewater-clay-vb-scoot.md" },
  { slug: "cookbook/astro-landing-page", title: "An Astro landing page with a local model", file: "docs/cookbook/astro-landing-page.md", strip: ["**Contents**"] },
  { slug: "concepts/decisions", title: "Design decisions", file: "docs/decisions.md" }
];
// Sections that only make sense in the README itself.
const SKIP = ["Contents", "Cookbook: an Astro landing page", "Cookbook: a landing page", "We make unreliable AI reliable"];
// Videos are served as they are; everything else goes through Astro's image pipeline.
const AS_IS = /\.(mp4|webm|webp)$|-poster\.png$|^(?:phone-|taskmaster).*\.png$/;

const githubSlug = (s) => s.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");

function sections(md) {
  const out = [];
  let cur = null, fenced = false;
  for (const line of md.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const m = !fenced && line.match(/^## (.+)$/);
    if (m) { cur = { title: m[1].trim(), body: [] }; out.push(cur); continue; }
    if (cur) cur.body.push(line);
  }
  return out.map((s) => ({ ...s, body: s.body.join("\n").trim() }));
}

// README anchor (and cookbook ../../README.md#anchor) -> the page holding that section, plus its own anchor.
const anchorPage = new Map();
for (const p of PAGES) p.sections.forEach((t, i) => anchorPage.set(githubSlug(t), `/${p.slug}/${i === 0 ? "" : "#" + githubSlug(t)}`));
anchorPage.set(githubSlug("Add-ons: pages of your own"), "/guides/add-ons/");
anchorPage.set(githubSlug("Cookbook: an Astro landing page"), "/cookbook/astro-landing-page/");

function rewrite(md, sourceDir, pageSlug) {
  const pageDir = join(docs, dirname(pageSlug));
  // A link around an image ([![alt](poster)](video)) hides its outer target from the pattern below; videos are
  // served as they are, so point those at /media/ first.
  md = md.replace(/\]\((?:\.\.\/)*docs\/media\/([^)\s]+\.(?:mp4|webm))\)/g, "](/media/$1)");
  // images written as HTML (to set a width) are served as they are too
  md = md.replace(/<img src="docs\/media\/((?:phone-|taskmaster)[^"]+)"/g, '<img src="/media/$1"');
  return md.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g, (all, bang, text, href) => {
    if (/^(https?:|mailto:)/.test(href)) return all;
    if (href.startsWith("#")) {
      // an anchor in the README moves with its section; anchors inside the cookbook or decisions stay put
      return sourceDir === "." && anchorPage.has(href.slice(1)) ? `${bang}[${text}](${anchorPage.get(href.slice(1))})` : all;
    }
    const [path, hash] = href.split("#");
    const repoPath = posix.normalize(posix.join(sourceDir, path));
    if (repoPath === "README.md") return `${bang}[${text}](${hash && anchorPage.has(hash) ? anchorPage.get(hash) : "/"})`;
    if (repoPath === "docs/cookbook/astro-landing-page.md") return `${bang}[${text}](/cookbook/astro-landing-page/)`;
    if (repoPath === "docs/cookbook/tidewater-clay-vb-scoot.md") return `${bang}[${text}](/cookbook/tidewater-clay-vb-scoot/)`;
    if (repoPath === "docs/add-ons.md") return `${bang}[${text}](/guides/add-ons/)`;
    if (repoPath === "docs/decisions.md") return `${bang}[${text}](/concepts/decisions/)`;
    if (repoPath.startsWith("docs/media/")) {
      const name = repoPath.slice("docs/media/".length);
      if (AS_IS.test(name)) return `${bang}[${text}](/media/${name})`;
      return `${bang}[${text}](${relative(pageDir, join(assets, name)).split("\\").join("/")})`;
    }
    const kind = statSync(join(harness, repoPath), { throwIfNoEntry: false })?.isDirectory() ? "tree" : "blob";
    return `${bang}[${text}](${REPO_URL}/${kind}/main/${repoPath}${hash ? "#" + hash : ""})`;
  });
}

// The first sentence of the first plain paragraph, without Markdown, for the page description.
function describe(md) {
  const para = md.split(/\n\s*\n/).find((p) => /^[A-Za-z*`[]/.test(p.trim()) && !p.trim().startsWith("![") && !/^(```|~~~)/.test(p.trim()));
  const plain = (para || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`_]/g, "").replace(/\s+/g, " ").trim();
  return (plain.match(/^.*?[.!?](\s|$)/)?.[0] || plain).trim().replace(/"/g, "'");
}

function write(slug, title, body, order, source) {
  const file = join(docs, `${slug}.md`);
  mkdirSync(dirname(file), { recursive: true });
  const front = `---\ntitle: "${title.replace(/"/g, "'")}"\ndescription: "${describe(body)}"\nsidebar:\n  order: ${order}\n---\n`;
  writeFileSync(file, `${front}\n<!-- Generated by scripts/import.mjs from ${source} in the harness repository. Edit it there. -->\n\n${body}\n`);
  console.log("wrote", relative(root, file));
}

function copyTree(from, to, filter) {
  for (const name of readdirSync(from)) {
    const src = join(from, name), dst = join(to, name);
    if (statSync(src).isDirectory()) { copyTree(src, dst, filter); continue; }
    if (!filter(name)) continue;
    mkdirSync(to, { recursive: true });
    copyFileSync(src, dst);
  }
}

// --- run
for (const old of ["concepts/why-ruby"]) rmSync(join(docs, `${old}.md`), { force: true }); // pages that were renamed
const readme = readFileSync(join(harness, "README.md"), "utf8");
const bySection = new Map(sections(readme).filter((s) => !SKIP.includes(s.title)).map((s) => [s.title, s.body]));
PAGES.forEach((p, i) => {
  const parts = p.sections.map((t, j) => {
    const body = bySection.get(t);
    if (body === undefined) throw new Error(`README has no section "## ${t}"`);
    return j === 0 ? body : `## ${t}\n\n${body}`;
  });
  write(p.slug, p.title, rewrite(parts.join("\n\n"), ".", p.slug) + (p.alsoHere ? `\n\n${p.alsoHere}` : ""), i + 1, "README.md");
});
FILES.forEach((f, i) => {
  let md = readFileSync(join(harness, f.file), "utf8").replace(/<!--[\s\S]*?-->\s*/g, "").replace(/^# .+\n+/, "");
  for (const marker of f.strip || []) md = md.replace(new RegExp(`${marker.replace(/\*/g, "\\*")}\\n[\\s\\S]*?(?=\\n## )`), "");
  write(f.slug, f.title, rewrite(md.trim(), posix.dirname(f.file), f.slug), f.order ?? 100 + i, f.file);
});
rmSync(assets, { recursive: true, force: true });
rmSync(pub, { recursive: true, force: true });
copyTree(join(harness, "docs", "media"), assets, (n) => !AS_IS.test(n));
copyTree(join(harness, "docs", "media"), pub, (n) => AS_IS.test(n));
console.log("copied media");
