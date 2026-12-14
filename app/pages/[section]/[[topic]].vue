<script setup lang="ts">
import {
  sections,
  sectionKeys,
  relatedDocs,
  references,
  type Section,
  type Topic,
} from '~/discovery'
import { useSite } from '~/i18n'
import { siteURL } from '~/locales'
definePageMeta({
  validate(route) {
    const group = route.params.section as Section
    return (
      sectionKeys.includes(group) &&
      (!route.params.topic || sections[group].some((name) => name === route.params.topic))
    )
  },
})
const { messages, canonical, local, docsPath } = useSite()
const route = useRoute()
const section = route.params.section as Section
const topic = route.params.topic as Topic | undefined
const group = messages.sections[section]
const entry = topic ? messages.articles[topic] : undefined
const page = entry || group
const title = page.title.includes('QIWE Code') ? page.title : page.title + ' — QIWE Code'
const base = useRuntimeConfig().app.baseURL
const doc = topic ? relatedDocs[topic] : undefined
const heading =
  messages.explore[
    (
      {
        features: 'example',
        download: 'start',
        compare: 'compare',
        blog: 'blog',
        guides: 'steps',
      } as const
    )[section]
  ]
const picture = doc === 'git' ? 'history' : doc === 'deployment' ? 'comparison' : 'workspace'
const alt = {
  history: messages.preview.altHistory,
  comparison: messages.preview.altComparison,
  workspace: messages.preview.altWorkspace,
}
useSeoMeta({
  title,
  description: page.description,
  ogTitle: title,
  ogDescription: page.description,
  ogUrl: canonical,
  ogType: entry ? 'article' : 'website',
  ogImage: siteURL + 'images/' + picture + '-en.webp',
})
</script>
<template>
  <div>
    <SiteHeader :messages="messages" section="discovery" />
    <main id="main" class="shell discovery">
      <header class="lead">
        <NuxtLink v-if="entry" class="back" :to="local('/' + section + '/')"
          >← {{ group.title }}</NuxtLink
        >
        <h1>{{ page.title }}</h1>
        <p class="section-description">{{ page.description }}</p>
      </header>
      <template v-if="entry && doc && topic">
        <div class="story">
          <article>
            <h2>{{ heading }}</h2>
            <p>{{ entry.body }}</p>
            <h2>{{ entry.question }}</h2>
            <p>{{ entry.answer }}</p>
            <div class="actions">
              <NuxtLink
                class="button"
                :to="section === 'download' ? '#download' : local('/#download')"
                >{{ messages.nav.download }} <SiteIcon name="download"
              /></NuxtLink>
              <NuxtLink class="text-link" :to="docsPath(doc)"
                >{{
                  doc === 'release-notes'
                    ? messages.releaseNotes.label
                    : messages.docs.pages[doc].title
                }}
                <SiteIcon name="arrow"
              /></NuxtLink>
              <a v-if="references[topic]" class="text-link" :href="references[topic]"
                >{{ messages.explore.source }} ↗</a
              >
            </div>
          </article>
          <figure>
            <a :href="base + 'images/' + picture + '-en.webp'"
              ><img :src="base + 'images/' + picture + '-en.webp'" :alt="alt[picture]"
            /></a>
            <figcaption>{{ messages.preview.caption }}</figcaption>
          </figure>
        </div>
        <DownloadSection v-if="section === 'download'" :messages="messages" :system="topic" />
        <h2 class="related">{{ messages.explore.more }}</h2>
      </template>
      <div class="directory">
        <NuxtLink
          v-for="key in sections[section].filter((k) => k !== topic)"
          :key="key"
          :to="local('/' + section + '/' + key + '/')"
        >
          <strong>{{ messages.articles[key].title }} <SiteIcon name="arrow" /></strong>
          <span>{{ messages.articles[key].description }}</span>
        </NuxtLink>
      </div>
    </main>
    <SiteFooter :messages="messages" />
  </div>
</template>
<style scoped>
.discovery {
  padding-block: clamp(40px, 6vw, 90px);
  overflow-wrap: anywhere;
}
.lead {
  max-width: 900px;
  margin-bottom: clamp(26px, 4vw, 52px);
}
.back {
  display: inline-block;
  margin-bottom: 22px;
  color: var(--accent);
  font-weight: 700;
}
h1 {
  font-size: clamp(34px, 5vw, 66px);
  letter-spacing: -0.045em;
  line-height: 1.06;
  margin: 0 0 20px;
  text-wrap: balance;
}
.story {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5%;
  align-items: start;
}
h2,
strong {
  font-size: clamp(21px, 2vw, 28px);
  letter-spacing: -0.025em;
  line-height: 1.18;
  margin: 0 0 12px;
}
article p {
  font-size: 18px;
  line-height: 1.65;
  color: var(--muted);
  margin: 0 0 28px;
}
.actions {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  align-items: center;
}
.button {
  background: var(--hero-blue);
  color: white;
  border-radius: 100px;
  padding: 14px 24px;
  min-height: 48px;
}
svg {
  width: 18px;
  height: 18px;
  flex: none;
}
figure {
  padding: clamp(16px, 2.5vw, 36px);
  background: var(--surface);
  border-radius: 26px;
}
img {
  border-radius: 10px;
  box-shadow: 0 12px 24px #142e4e21;
}
figcaption {
  margin-top: 20px;
  text-align: center;
  color: var(--quiet);
  font-size: 14px;
}
.related {
  margin: 64px 0 20px;
}
.directory {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(310px, 100%), 1fr));
  gap: 16px;
}
.directory a {
  background: var(--surface);
  padding: 28px;
  border-radius: 22px;
}
.directory a:hover {
  background: var(--raised);
  color: var(--accent);
}
strong {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 22px;
}
span {
  color: var(--muted);
  line-height: 1.5;
}
@media (max-width: 800px) {
  .story {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}
</style>
