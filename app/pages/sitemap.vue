<script setup lang="ts">
import { useSite } from '~/i18n'
import { sectionKeys, sections } from '~/discovery'
import { docsSlugs } from '~/docs'
import { publicReleaseNotes } from '~/release-notes'
const { messages, local, docsPath, releaseNotesPath, licensePath, roadmapPath, canonical } =
  useSite()
const copy = messages.sitemap
const title = copy.title + ' — QIWE Code'
useSeoMeta({
  title,
  description: copy.description,
  ogTitle: title,
  ogDescription: copy.description,
  ogUrl: canonical,
})
const releases = publicReleaseNotes(useRuntimeConfig().public.releasePublications)
const icons = {
  features: 'spaces',
  compare: 'branch',
  download: 'download',
  guides: 'terminal',
  blog: 'code',
}
const groups = [
  ...sectionKeys.map((id) => ({
    id,
    icon: icons[id],
    title: messages.sections[id].title,
    path: local('/' + id + '/'),
    links: sections[id].map((key) => ({
      name: messages.articles[key].title,
      path: local('/' + id + '/' + key + '/'),
    })),
  })),
  {
    id: 'product',
    icon: 'computer',
    title: copy.product,
    links: [
      { name: copy.home, path: local('/') },
      { name: messages.roadmap.title, path: roadmapPath },
      { name: messages.license.label, path: licensePath },
    ],
  },
  {
    id: 'docs',
    icon: 'folder',
    title: messages.docs.label,
    path: docsPath(),
    links: docsSlugs.map((slug) => ({
      name: messages.docs.pages[slug].title,
      path: docsPath(slug),
    })),
  },
  {
    id: 'versions',
    icon: 'pipeline',
    title: messages.releaseNotes.title,
    path: releaseNotesPath(),
    links: releases.map(({ version }) => ({
      name: version === 'unreleased' ? messages.releaseNotes.upcoming : version,
      path: releaseNotesPath(version),
    })),
  },
]
const query = ref('')
const input = useTemplateRef<HTMLInputElement>('input')
const visible = computed(() => {
  const term = query.value.trim().toLowerCase()
  return groups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) =>
        (group.title + ' ' + link.name + ' ' + link.path).toLowerCase().includes(term),
      ),
    }))
    .filter((group) => group.links.length)
})
function clear() {
  query.value = ''
  input.value?.focus()
}
</script>
<template>
  <div>
    <SiteHeader :messages="messages" section="discovery" />
    <main id="main" class="shell map">
      <PageIntro :title="copy.title" :description="copy.description" illustration="project-folder">
        <div class="search">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            ref="input"
            v-model="query"
            type="search"
            :placeholder="copy.search"
            :aria-label="copy.search"
            @keydown.esc="clear"
          />
          <button v-if="query" type="button" :aria-label="copy.clear" @click="clear">×</button>
        </div>
      </PageIntro>
      <div class="groups" aria-live="polite">
        <p v-if="!visible.length">{{ copy.empty }}</p>
        <section v-for="group in visible" :key="group.id" :class="group.id">
          <h2>
            <span class="icon"><SiteIcon :name="group.icon" /></span>
            <NuxtLink v-if="group.path" :to="group.path"
              >{{ group.title }} <SiteIcon name="arrow"
            /></NuxtLink>
            <template v-else>{{ group.title }}</template>
          </h2>
          <ul>
            <li v-for="link in group.links" :key="link.path">
              <NuxtLink :to="link.path">{{ link.name }}</NuxtLink>
            </li>
          </ul>
        </section>
      </div>
    </main>
    <SiteFooter :messages="messages" />
  </div>
</template>
<style scoped>
.map {
  padding-block: clamp(20px, 4vw, 54px) 72px;
}
.search {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 490px;
  margin-top: 26px;
  background: white;
  color: var(--muted);
  border-radius: 16px;
  padding: 0 16px;
  box-shadow: 0 6px 18px #0a33822b;
}
.search:focus-within {
  outline: 3px solid #ffb559;
  outline-offset: 3px;
}
svg {
  width: 21px;
  height: 21px;
  flex: none;
}
input {
  min-width: 0;
  flex: 1;
  padding: 17px 0;
  font: inherit;
  font-size: 16px;
  background: none;
  border: none;
  color: var(--ink);
  outline: none;
}
input::-webkit-search-cancel-button {
  display: none;
}
button {
  cursor: pointer;
  border: 0;
  background: none;
  color: var(--accent);
  font-size: 24px;
  min-height: 42px;
}
.groups {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 28px;
}
section {
  flex: 1 1 310px;
  min-width: 0;
  padding: clamp(19px, 2.2vw, 32px);
  border: 1px solid var(--line);
  border-radius: 24px;
  overflow-wrap: anywhere;
}
.groups p,
.docs,
.versions,
.features {
  flex-basis: 100%;
}
.features {
  background: #f3f7ff;
  border-color: #dce8ff;
}
h2,
h2 a,
.icon {
  display: flex;
  align-items: center;
  gap: 12px;
}
h2 {
  font-size: clamp(20px, 2vw, 25px);
  letter-spacing: -0.035em;
  margin: 0 0 16px;
  line-height: 1.17;
}
h2 a svg {
  width: 17px;
  color: var(--accent);
}
.icon {
  background: #e4eeff;
  color: var(--hero-blue);
  width: 40px;
  height: 40px;
  flex: none;
  justify-content: center;
  border-radius: 13px;
}
.features .icon {
  background: var(--hero-blue);
  color: white;
}
.download .icon,
.guides .icon {
  background: #fff0da;
  color: #985000;
}
ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 2px 24px;
}
.docs ul,
.features ul {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
li a {
  display: block;
  padding: 8px 0;
  color: var(--muted);
  font-weight: 500;
  line-height: 1.45;
}
a:hover {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.versions ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.versions li a {
  padding: 8px 14px;
  border-radius: 12px;
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.groups p {
  text-align: center;
  padding: 24px;
}
@media (max-width: 970px) {
  .docs ul,
  .features ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 670px) {
  .docs ul,
  .features ul {
    grid-template-columns: 1fr;
  }
  .search {
    gap: 7px;
    padding: 0 10px;
  }
  .search svg {
    width: 17px;
  }
  .map :deep(.page-intro) {
    padding: 22px;
  }
}
</style>
