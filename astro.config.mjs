// @ts-check
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 V and Bruno LLC
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

const REPO = "https://github.com/Viktotovich/vb-harness-for-agentic-building";

export default defineConfig({
  site: "https://vb-harness.vandbruno.net",
  redirects: { "/concepts/why-ruby": "/concepts/why-typescript/" },
  integrations: [
    starlight({
      title: "VB Harness",
      description: "VB Harness: proof-first coding with local models. Small tasks, your project's own checks, and an evidence-gated review.",
      favicon: "/favicon.png",
      logo: { src: "./src/assets/logo.svg", alt: "" },
      social: [{ icon: "github", label: "GitHub", href: REPO }],
      customCss: ["./src/styles/fonts.css", "./src/styles/theme.css"],
      components: {
        // The documentation is dark only.
        ThemeProvider: "./src/components/ThemeProvider.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
        Footer: "./src/components/Footer.astro"
      },
      expressiveCode: {
        themes: ["github-dark-default"],
        styleOverrides: { borderRadius: "6px", borderColor: "#333333", codeBackground: "#1f1f1f", frames: { editorTabBarBackground: "#111111", terminalTitlebarBackground: "#111111" } }
      },
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#171717" } },
        // The link preview for every page: the app at work, with the name and what it does.
        { tag: "meta", attrs: { property: "og:image", content: "https://vb-harness.vandbruno.net/og.png" } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: "VB Harness: real coding work from a local model. The app building a blog task by task." } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://vb-harness.vandbruno.net/og.png" } }
      ],
      sidebar: [
        { label: "Getting started", items: [{ autogenerate: { directory: "start" } }] },
        { label: "Guides", items: [{ autogenerate: { directory: "guides" } }] },
        { label: "Cookbook", items: [{ autogenerate: { directory: "cookbook" } }] },
        { label: "Concepts", items: [{ autogenerate: { directory: "concepts" } }] },
        { label: "Project", items: [{ slug: "project/development" }, { slug: "project/disclaimer" }, { label: "Need help?", slug: "need-help" }] }
      ]
    })
  ]
});
