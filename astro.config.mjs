// @ts-check
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 V and Bruno LLC
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

const REPO = "https://github.com/V-and-Bruno/vb-harness-for-agentic-building";

export default defineConfig({
  site: "https://vb-harness.vandbruno.net",
  redirects: { "/concepts/why-ruby": "/concepts/why-typescript/" },
  integrations: [
    starlight({
      title: "VB Harness",
      description: "VB Harness: an AI model builds in small parts, and your project's own checks decide what is kept.",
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
        { tag: "meta", attrs: { name: "theme-color", content: "#14161a" } },
        // The link preview for every page: the app at work, with the name and what it does.
        { tag: "meta", attrs: { property: "og:image", content: "https://vb-harness.vandbruno.net/og-v2.png" } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: "VB Harness: local models write, your checks decide. The app showing a finished build and its changed lines." } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://vb-harness.vandbruno.net/og-v2.png" } }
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
