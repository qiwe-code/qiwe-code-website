<script setup lang="ts">
import { sections } from '~/discovery'
import { locales, siteURL } from '~/locales'
import { useSite } from '~/i18n'
const { licensePath, docsPath, messages, releaseNotesPath, canonical, local } = useSite()

const base = useRuntimeConfig().app.baseURL
const release = useRuntimeConfig().public.downloadRelease

useHead(() => ({
  title: messages.meta.title,
  script: [
    {
      type: 'application/ld+json',
      textContent: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': siteURL + '#software',
        name: 'QIWE Code',
        url: canonical,
        description: messages.meta.description,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: ['macOS', 'Windows', 'Linux'],
        inLanguage: locales,
        softwareVersion: release.version,
        license: new URL(licensePath, siteURL).href,
        screenshot: siteURL + 'images/workspace-en.webp',
        downloadUrl: canonical + '#download',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, url: canonical + '#download' },
      }),
    },
  ],
}))
useSeoMeta({
  description: () => messages.meta.description,
  ogTitle: () => messages.meta.title,
  ogDescription: () => messages.meta.description,
  ogType: 'website',
  ogUrl: canonical,
  ogImage: `${siteURL}images/workspace-en.webp`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="landing">
    <SiteHeader :messages="messages" />
    <main id="main">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-lines" aria-hidden="true" />
        <div class="shell hero-shell">
          <div class="hero-intro">
            <img
              class="hero-art hero-folder"
              :src="`${base}images/project-folder.webp`"
              width="480"
              height="473"
              alt=""
            />
            <img
              class="hero-art hero-keys"
              :src="`${base}images/keycaps.webp`"
              width="700"
              height="508"
              alt=""
            />
            <NuxtLink
              class="release-pill"
              :to="release.hasNotes ? releaseNotesPath(release.version) : release.url"
            >
              <span class="release-dot" aria-hidden="true" /><strong>v{{ release.version }}</strong>
              <span class="release-divider" aria-hidden="true" />{{ messages.hero.release
              }}<SiteIcon name="arrow" />
            </NuxtLink>
            <h1 id="hero-title" class="preserve-lines">{{ messages.hero.title }}</h1>
            <p class="hero-description">{{ messages.hero.description }}</p>
            <div class="hero-actions">
              <a class="hero-download" href="#download"
                ><SiteIcon name="download" />{{ messages.hero.download }}</a
              >
              <a class="hero-explore" href="#preview"
                >{{ messages.hero.source }}<span aria-hidden="true">↓</span></a
              >
            </div>
            <p class="platform-note">{{ messages.hero.platforms }}</p>
          </div>
          <ProductShowcase :messages="messages" />
        </div>
      </section>
      <div class="shell main-sections">
        <FeatureSection :messages="messages" />
        <nav class="feature-links" :aria-label="messages.explore.all">
          <NuxtLink
            v-for="name in sections.features"
            :key="name"
            :to="local('/features/' + name + '/')"
            >{{ messages.articles[name].title }}</NuxtLink
          >
        </nav>
        <LandingWorkflow />
        <section class="local-section section-space" aria-labelledby="local-title">
          <ScrollReveal class="local-copy">
            <h2 id="local-title" class="section-title preserve-lines">
              {{ messages.local.title }}
            </h2>
            <p class="section-description">{{ messages.local.description }}</p>
            <ul class="local-points">
              <li v-for="point in messages.local.points" :key="point">
                <SiteIcon name="check" />{{ point }}
              </li>
            </ul>
            <a class="store-link" href="https://github.com/qiwe-code/qiwe-code-store#readme"
              >{{ messages.local.link }} <SiteIcon name="arrow"
            /></a>
          </ScrollReveal>
          <ScrollReveal class="local-diagram" variant="scene">
            <div class="diagram-computer">
              <SiteIcon name="computer" /><span>{{ messages.local.folderLabel }}</span
              ><span class="local-indicator" />
            </div>
            <div class="diagram-connection" />
            <div class="diagram-workspace">
              <div class="diagram-title">
                <img :src="`${base}images/brand-mark.webp`" width="24" height="24" alt="" /><span>{{
                  messages.local.spaceLabel
                }}</span>
              </div>
              <div class="diagram-row">
                <SiteIcon name="folder" />{{ messages.local.projectLabel
                }}<span class="diagram-line" />
              </div>
              <div class="diagram-row">
                <SiteIcon name="code" />{{ messages.local.codeLabel }}<span class="diagram-line" />
              </div>
              <div class="diagram-row">
                <SiteIcon name="branch" />{{ messages.local.historyLabel
                }}<span class="diagram-line" />
              </div>
            </div>
            <p>{{ messages.local.note }}</p>
          </ScrollReveal>
        </section>

        <LanguageSection />
        <RoadmapSection :messages="messages" preview />
        <div class="download-wrap"><DownloadSection :messages="messages" /></div>

        <section class="section-space" aria-labelledby="contributing-title">
          <div class="contributor-card">
            <div>
              <h2 id="contributing-title" class="section-title">
                {{ messages.contributing.title }}
              </h2>
              <p class="section-description">{{ messages.contributing.description }}</p>
            </div>
            <NuxtLink class="contributor-link" :to="docsPath('contributing')">
              {{ messages.contributing.link }} <SiteIcon name="arrow" />
            </NuxtLink>
          </div>
        </section>

        <section id="faq" class="faq section-space" aria-labelledby="faq-title">
          <h2 id="faq-title">{{ messages.faq.title }}</h2>
          <div class="faq-list">
            <details v-for="item in messages.faq.items" :key="item.question">
              <summary>{{ item.question }}<SiteIcon name="plus" /></summary>
              <p>{{ item.answer }}</p>
            </details>
          </div>
        </section>
      </div>
    </main>
    <SiteFooter :messages="messages" />
  </div>
</template>

<style scoped>
.feature-links {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 26px;
}
.feature-links a {
  background: var(--surface);
  color: var(--accent);
  padding: 12px 18px;
  font-weight: 650;
  border-radius: 24px;
}
.feature-links a:hover {
  background: var(--raised);
}
</style>
