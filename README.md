# QIWE Code website

This repository builds the public [QIWE Code website](https://qiwe-code.ru/) with Nuxt. GitHub Pages
serves static HTML, images, and browser assets. The editor and the store have independent release
workflows. The website credits [vamez.ru](https://vamez.ru) in the footer.

## Analytics

Yandex Metrika counter 115090319 records the initial page view on qiwe-code.ru.
Nuxt sends subsequent path and query changes without counting fragment navigation.
The counter enables Webvisor, click maps, link tracking, accurate bounce tracking, and dataLayer ecommerce.
Browsers without JavaScript request the fallback pixel.

Russian uses the root paths. English uses `/en/` and Spanish uses `/es/`.
The header links each page to its translations. See the [content guide](docs/content.md)
and [search topics](docs/search.md) before adding pages.

## Local development

Use Node.js 24.15 or newer within the 24.x line. Start the development server from this checkout.

```sh
npm ci
npm run dev
```

Installation fetches the editor data and prepares Nuxt. Nuxt prints the preview address.
Run `npm run sync:editor` to refresh the local data. The initial sync requires GitHub access.
The optional `GH_TOKEN` authenticates build-time API requests and stays outside the public site.
To preview local editor changes, set `QIWE_EDITOR_DIR` to the absolute path of that checkout
before syncing. The sync still checks actual published downloads on GitHub.

Use the project scripts to check the website from the repository root.

```sh
npm run check
npm audit --audit-level=moderate
npm run generate
npm test
npx playwright install chromium
npm run test:browser
```

`npm run check` runs Prettier, ESLint, and TypeScript checks. Generation writes `.output/public`.
Set `NUXT_APP_BASE_URL=/qiwe-code-website/` before generation and testing to exercise the project
site. Use `/` for the custom domain. Keep the same base path for generated-page and browser tests.

## Editor data

The editor owns its [authored release notes](https://github.com/qiwe-code/qiwe-code/blob/main/docs/release-notes/releases.json)
and [product license](https://github.com/qiwe-code/qiwe-code/blob/main/LICENSE). The sync resolves
the editor's main commit once and reads both files from that commit. It also reads the editor's
published stable GitHub Releases and their asset names, URLs, and sizes. The sync also requests
the latest release directly because GitHub can publish it before updating the release list.

The sync writes these inputs to the ignored `.data/editor.json` in one operation. Generation and
tests use that snapshot. Changes in download counts or unrelated editor commits do not change the
content digest. GitHub API errors stop the sync and leave the previous snapshot available.

The download cards select the newest stable release with complete assets for each platform.
New downloads use `qiwe-code-`. Older releases use `iwe-code-`. Each link uses the exact URL from GitHub.
Numbered release pages use the current product name when displaying historical notes.
The editor snapshot and the original license preserve their source text.
Each numbered release page requires published notes or a prepared version matching a published
GitHub release. The site uses the translation for each page language. The unreleased page identifies draft changes.
The footer, documentation sidebar, and roadmap link to the version pages. The roadmap shows up to
three highlights per published release and gives planned features no release dates.

## Publish and recover

The [Website workflow](.github/workflows/website.yml) checks formatting, lint, types, dependencies,
generated pages, and Chromium behavior. A push to main deploys after every check passes.
A pull request runs the checks at the project base path. Only main can deploy to the
`github-pages` environment. Configure Pages to use GitHub Actions.

Every hour at minute 17 UTC, the workflow checks the editor inputs. It compares their SHA-256,
the website commit, and the requested base path with the live `site-build.json`.
Changed inputs trigger a full build and deployment. Unchanged inputs finish after the comparison.
The timer also catches missed release events. GitHub may delay scheduled runs.

Use GitHub CLI to refresh the website immediately.

```sh
gh workflow run website.yml --repo qiwe-code/qiwe-code-website --ref main
```

Prepare and test a root-based artifact before switching the custom domain.

```sh
gh workflow run website.yml --repo qiwe-code/qiwe-code-website --ref main -f base_path=/ -f deploy=false
```

Verified artifacts remain available on the workflow run for 14 days. The manual `base_path` input
accepts `auto`, `/`, and `/qiwe-code-website/`. The default follows GitHub Pages. The default
`deploy` value is true. For the domain cutover, dispatch with `base_path=/` and deploy enabled.
Verify `site-build.json`, the home page, documentation, download links, and HTTPS on the new address.

The [redirect site](https://github.com/qiwe-code/website-redirect) serves links from the former domain.
It preserves paths, query strings, and fragments when JavaScript is enabled.

A failed check or upload leaves the current Pages deployment available. Retry failed jobs from
the original run. When GitHub Releases or editor data have changed, start a fresh run.
To restore a previous website revision, revert the website change on main and check the deployment.

## Maintain content and assets

Use the [content guide](docs/content.md) for routes, accessibility checks, screenshots, image
licenses, download behavior, and documentation structure. The public
[package author page](https://qiwe-code.ru/docs/package-authors/) links to both store guides.

The source history came from the editor's `website/` directory at commit
`9f33380a78732fd465d989cc5e28fc0164d0faf6`. The website retains the Apache 2.0 license in
[LICENSE](LICENSE). The [Bootstrap Icons license](licenses/bootstrap-icons.txt) applies to the
embedded platform icons.
