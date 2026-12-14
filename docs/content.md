# Website content and assets

Keep Russian, English and Spanish text together in `app/i18n/{ru,en,es}.json`.
Russian owns the existing paths. English and Spanish use `/en/` and `/es/`.
Each page declares its own canonical URL. The alternate links include all translations and Russian as the default.
Use the language menu to keep the current page, query and fragment.
The license preserves its original English text. Keep code, file names and commands intact.

Use current application screenshots without credentials or private project content.

The screenshots come from existing Iced rendering tests with fictional fixture projects. They show
the actual application interface in English. Regenerate the screenshots when the illustrated
interface changes.

The landing page presents QIWE Code as a native code editor and project workspace. The introduction
and workflow cover local editing, autosave, project organization, and Git review. Six feature cards
cover editing, spaces, Git, the terminal, pipelines, and deployment. Links below these cards lead to detailed feature pages. The gallery starts with the editor and follows with project search, Git
history, file comparison, and editor settings. The workspace section explains optional modules. The
gallery shows the current interface with fictional sample data.

The language section puts Rust, Go, TypeScript, and Python first. It also lists packages for
frameworks, stylesheets, and code tools. The section explains the editor’s package suggestions.
Keep the list aligned with the [published package catalog](https://qiwe-code.github.io/qiwe-code-store/catalog.json).
The TypeScript package supports both TypeScript and JavaScript.

`app::tests::render_website_screenshots_when_requested` renders the five website views from
fictional English fixtures. In the editor checkout, set `QIWE_RENDER_DIR` to a new temporary directory and run that rendering
target. Convert its PNG outputs to the five `public/images/*-en.webp`
files with lossless `cwebp` encoding. Keep the current image dimensions and inspect every capture
before replacing website assets. The rendering target uses fictional data.

The screenshot fixture disables the pipelines and deployment modules. The gallery preserves each
complete screenshot at every viewport width. Its controls wrap across lines on small screens.

All website bitmap images use lossless WebP, including the product icon. Generated-page tests reject
other bitmap formats in the published files.

The download section uses the latest stable release and its verified asset links. See the
[editor data guide](../README.md#editor-data) for build requirements.

The download cards use Apple, Windows, and Tux SVG paths from
[Bootstrap Icons v1.13.1](https://github.com/twbs/icons/tree/v1.13.1). The website embeds these
paths locally and uses the card text color. The MIT license remains in
`licenses/bootstrap-icons.txt`.

The macOS and Windows cards share the top row and have equal heights. Linux spans the full row below
them. On narrow screens, each card fits its content and the cards stack vertically.

The download section detects desktop systems in the browser after the page loads. It moves the
Windows card first on Windows and highlights the detected system. Explicit browser architecture
hints select a matching package. The website does not infer a Mac processor from the browser's Intel
identification. Without reliable architecture hints, macOS prioritizes Apple Silicon and keeps Intel
available. Mobile devices keep all desktop downloads available without a detected-system badge. ARM
devices without a matching package receive a compatibility note. Detection never starts a download.

Selected sections appear once when they enter the viewport. Feature cards and workflow steps appear
in sequence. The comparison screenshot opens from the center toward both edges. The workspace
diagram reveals its connection and rows in order. `IntersectionObserver` starts these effects.

The website shares a responsive navigation bar, footer, local font, and light color palette.
The landing page uses a blue hero, illustrated feature cards, and a three-step interactive workflow.
The workflow pairs each step with an actual editor view. The mobile menu supports keyboard navigation.
The decorative folder and keycaps use local WebP assets. The page serves DM Sans locally under the SIL Open Font License.

The gallery fades in and grows to full size as you scroll. On desktop, its frame also tilts forward
into place. Browsers without CSS scroll timelines use a one-time entrance. The website honors
reduced-motion preferences and immediately reveals keyboard-focused content. Content remains
available without JavaScript or observer support. Browser tests cover scroll progress, section
entrances, reduced motion, keyboard focus, and screenshot selection.

## Roadmap

The landing page previews two planned features and one highlight from the latest published release.
The full roadmap lives at `/roadmap/`. It lists all planned features and sorts published releases by
date. Each release links to its full notes. The roadmap shows up to three highlights per release and
prioritizes new features.

Update the planned features in all three catalogs. Remove a plan when a stable release ships it.
The roadmap uses release notes for shipped features and assigns no dates to planned features.

## Documentation section

The website keeps every product guide in one documentation section. The overview lives at `/docs/`.
Each page belongs to a sidebar group: Start, Workspace, Tools, Modules, Automation, and Releases.
The sidebar lists every page and highlights the current one. A collapsible disclosure replaces the
sidebar on small screens.

The Start group covers installation, settings, provider accounts, updates, and contributing. The
landing page links to the contributor guide for editor checks and pull requests. Workspace guides
cover projects and editing. Tools covers Git, pipelines, the terminal, and deployment. The Modules
group covers installed modules, module development, and the package author guide. Automation covers
CLI, MCP, and deep links.
Release notes stay in the same sidebar.

See the [editor documentation](https://github.com/qiwe-code/qiwe-code/tree/main/docs) for product references. Add a public page to
`app/docs.ts`, all three catalogs and the corresponding page component. Nuxt generates the sitemap from the same route list.

The page structure and the sidebar live in `app/docs.ts`. All page texts live in the `docs` catalog
block in `app/i18n/`. `DocsLayout.vue` renders the shell with the sidebar. `DocsPage.vue` renders a
generic article from catalog sections. Use the stacked layout for command lists. It places each
explanation below its command. `DocsOverviewPage.vue` renders the overview. `ReleaseNotesPage.vue`
uses the same shell.

Old addresses that moved into the section (`/cli/`, `/mcp/`, `/modules/`, `/external/`,
`/releases/`, and old release version pages) are unknown routes. The error page recognizes them and
redirects the browser to the matching documentation page.

## License and security

The footer links to `/license/`. The page displays the product license from the selected editor
commit. The independent website license remains at the repository root.

The lockfile uses scoped overrides for patched `minimatch` and `glob` versions. Review overrides
when upstream dependencies update. CI audits the full dependency tree and rejects moderate, high,
and critical advisories. Run all checks after dependency changes.
