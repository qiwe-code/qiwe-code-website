# Search topics and localization

These phrases describe possible searches. They carry no traffic or ranking estimates.
Use the Russian path in the first column. Add `/en` or `/es` for the other languages.

| Path                        | Russian                        | English                          | Spanish                               |
| --------------------------- | ------------------------------ | -------------------------------- | ------------------------------------- |
| /                           | нативный редактор кода         | native code editor               | editor de código nativo               |
| /features/git/              | история Git и сравнение файлов | Git history viewer               | historial de Git                      |
| /features/sftp/             | редактор с SFTP                | code editor with SFTP            | editor con SFTP                       |
| /features/terminal/         | редактор с терминалом          | integrated terminal              | editor con terminal                   |
| /features/gitlab-pipelines/ | сборки GitLab CI               | GitLab pipeline desktop client   | pipelines de GitLab en el escritorio  |
| /features/github-actions/   | задания GitHub Actions         | GitHub Actions desktop app       | tareas de GitHub Actions              |
| /features/workspaces/       | несколько проектов в редакторе | multi-project workspace          | varios proyectos en un espacio        |
| /features/mcp/              | редактор с сервером MCP        | editor with MCP server           | editor con servidor MCP               |
| /download/macos/            | редактор для Mac               | Mac code editor                  | editor para Mac                       |
| /download/windows/          | редактор для Windows           | Windows code editor              | editor para Windows                   |
| /download/linux/            | редактор для Linux             | Linux code editor                | editor para Linux                     |
| /compare/vscode/            | альтернатива VS Code           | VS Code alternative              | alternativa a VS Code                 |
| /compare/sublime-text/      | аналог Sublime Text            | Sublime Text alternative         | alternativa a Sublime Text            |
| /compare/zed/               | альтернатива Zed               | Zed alternative                  | alternativa a Zed                     |
| /guides/remote-files/       | как редактировать по SFTP      | edit remote files over SFTP      | editar archivos por SFTP              |
| /guides/file-history/       | как найти изменение в Git      | find a file change in Git        | buscar un cambio en Git               |
| /guides/failed-pipeline/    | как найти ошибку GitLab CI     | troubleshoot a GitLab job        | investigar errores de GitLab CI       |
| /blog/rust-editor/          | лёгкий редактор на Rust        | lightweight editor built in Rust | editor ligero en Rust                 |
| /blog/release-notes/        | история выпусков QIWE Code     | QIWE Code release process        | publicación de versiones de QIWE Code |

## Adding pages

Register the topic and its related guide in `app/discovery.ts`. Add its content to each catalog.
Use specific tasks for comparisons. Link the competing editor's documentation. Publish performance claims only with reproducible measurements.

Nuxt generates all translations as static HTML. The sitemap endpoint and prerender settings share `app/site-routes.ts`.
Release pages use the synchronized editor data. The homepage and documentation link to feature details.
Keep canonical links on the production domain even when testing the project base path.

After publication, check the sitemap and representative URLs in Google Search Console and Yandex Webmaster.
Compare impressions, clicks and download link clicks by language and landing page.
A generated page or a successful HTTP request cannot confirm search engine indexing.

## Sitemaps and application metadata

Submit `https://qiwe-code.ru/sitemap.xml` once. Its index references `sitemap-ru.xml`, `sitemap-en.xml` and `sitemap-es.xml`.
Each file lists canonical URLs for one language. The footer links to the localized HTML sitemap at `/sitemap/`.
Visitors can filter all page links by title, path or version number. The initial HTML contains all links.

Each homepage includes a SoftwareApplication JSON-LD block. It uses the synchronized version and the localized download section.
Only add ratings or reviews when the page displays verified feedback.
