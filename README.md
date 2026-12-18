# Jade Polo Portfolio

A static portfolio presenting Jade Polo's work in project coordination, web development, creative production, and research. It is built with HTML, CSS, and JavaScript and is published at [jdpappdev.github.io](https://jdpappdev.github.io/).

## What the site includes

| Area | What visitors can explore |
| --- | --- |
| [Home](index.html) and [About](about/index.html) | An introduction, work areas, and background. |
| [Coordination](virtual-assistance-project-coordination/index.html) | Project support examples and an editable practice tracker. |
| [Developer projects](developer-projects/index.html) | Project summaries, briefs, walkthrough recordings, and live demos. |
| [Creative projects](creative-projects/index.html) | Creative work, project briefs, and image comparisons. |
| [Research and content](research-content/index.html) | Research, writing, and documentation work. |
| [Contact](contact/index.html) | Contact links, a downloadable CV, and a form that opens an email draft. |

Project briefs open on their respective pages. Practice tracker edits are saved in the visitor's browser. The contact form opens a draft in Gmail or the visitor's email app for review and sending.
The Creative page gives one finished film the main viewing action, then groups the short-form series and interactive studies. It uses the projects’ own artwork and keeps playback optional. The page sequence draws on [Jackie Droujko’s film portfolio](https://www.jackiedroujko.com/portfolio) and [Ordinary Folk’s experiments](https://www.ordinaryfolk.co/play).

## Local preview

Run `node preview-server.cjs`, then open [the local site](http://127.0.0.1:8080/).

Run `npm run build:project-pages` after editing project brief data or its shared template. The generated pages provide direct links and social previews, and `npm test` checks they match the source.

## Checks before publishing

```sh
npm ci
npm test
npm run test:browser
npm run test:performance
```

The browser suite starts its own local preview on port 4173. It checks all seven pages at phone (390 px), portrait tablet (768 px), and desktop (1440 px) widths, then exercises navigation, downloads, the tracker, project media, and contact drafts in fresh browser sessions. The mobile performance suite checks cold first loads with 150 ms latency, 1.6 Mbps download, and 4× CPU slowdown. It reports largest contentful paint, cumulative layout shift, and initial response size against the budgets in [the performance test](tests/mobile-performance.spec.mjs). These are controlled lab checks, and the local preview serves uncompressed files.

GitHub Actions runs these checks on pushes and pull requests for this repository. Use Node.js 24 and Google Chrome to run the checks locally.

See [the repository guide](https://github.com/jdpappdev/jade-polo-portfolio/blob/main/REPOSITORY-RELATIONSHIP.md) for the source and publishing setup.

## Repository layout

```text
.
├── index.html                                Homepage
├── about/                                   About page
├── virtual-assistance-project-coordination/ Coordination page and tracker
├── developer-projects/                     Developer project page
├── creative-projects/                      Creative project page
├── research-content/                       Research and content page
├── contact/                                Contact page
├── assets/                                 Styles, images, animation data, and CV
├── scripts/                                Page behavior and project brief data
├── preview-server.cjs                      Local preview server
└── AGENTS.md                               Repository workflow guidance
```

Each page has its own `index.html`, giving it a clean URL when served from the site root. Public assets stay in `assets/` so the URLs used by the published site remain stable.
