<script setup lang="ts">
import { useSite, repository } from '~/i18n'
import { categories, publicReleaseNotes, releaseItemLabel } from '~/release-notes'
const { messages, releaseNotesPath, canonical, locale } = useSite()

const route = useRoute()
const config = useRuntimeConfig()
const releaseNotes = publicReleaseNotes(config.public.releasePublications)
const version = computed(() =>
  typeof route.params.version === 'string' ? route.params.version : undefined,
)
const notes = computed(() =>
  (version.value
    ? releaseNotes.filter((release) => release.version === version.value)
    : releaseNotes
  ).map((release) => ({
    ...release,
    sections: categories
      .map((category) => ({
        category,
        items: release.items.filter((item) => item.category === category),
      }))
      .filter((section) => section.items.length > 0),
  })),
)
const title = computed(() =>
  version.value
    ? `${version.value === 'unreleased' ? messages.releaseNotes.upcoming : version.value} — ${messages.releaseNotes.metaTitle}`
    : messages.releaseNotes.metaTitle,
)
const heading = computed(() =>
  version.value
    ? version.value === 'unreleased'
      ? messages.releaseNotes.upcoming
      : `QIWE Code ${version.value}`
    : messages.releaseNotes.title,
)
const description = computed(() => {
  const first = notes.value[0]?.items[0]
  if (!version.value || !first) return messages.releaseNotes.description
  const summary = releaseItemLabel(first, locale)
  const excerpt =
    summary.length > 145 ? summary.slice(0, 145).replace(/\s+\S*$/, '') + '…' : summary
  return heading.value + ' — ' + excerpt
})
function publishedDate(value: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(value),
  )
}
function tagLabel(tag: string) {
  const system = tag.startsWith('macos-')
    ? 'macOS'
    : tag.startsWith('windows-')
      ? 'Windows'
      : tag.startsWith('linux-')
        ? 'Linux'
        : undefined
  return system ? `${messages.releaseNotes.github} · ${system}` : messages.releaseNotes.github
}
useHead(() => ({
  title: title.value,
}))
useSeoMeta({
  description: () => description.value,
  ogTitle: () => title.value,
  ogDescription: () => description.value,
  ogType: 'website',
  ogUrl: canonical,
})
</script>

<template>
  <DocsLayout :messages="messages" slug="release-notes">
    <article class="release-article">
      <header class="release-heading docs-lead" :class="{ 'docs-lead--blue': !version }">
        <NuxtLink v-if="version" class="version-back" :to="releaseNotesPath()">
          <span aria-hidden="true">←</span>{{ messages.releaseNotes.allVersions }}
        </NuxtLink>
        <p v-else class="release-eyebrow">QIWE Code</p>
        <h1>{{ heading }}</h1>
        <p class="section-description">{{ messages.releaseNotes.description }}</p>
      </header>
      <nav v-if="!version" class="version-nav" :aria-label="messages.releaseNotes.versions">
        <NuxtLink
          v-for="release in notes"
          :key="release.version"
          :to="releaseNotesPath(release.version)"
        >
          {{ release.version === 'unreleased' ? messages.releaseNotes.upcoming : release.version }}
        </NuxtLink>
      </nav>
      <div class="release-list">
        <article
          v-for="release in notes"
          :key="release.version"
          class="release-entry"
          :data-version="release.version"
        >
          <header class="entry-heading">
            <h2 v-if="!version">
              <NuxtLink :to="releaseNotesPath(release.version)">{{
                release.version === 'unreleased'
                  ? messages.releaseNotes.upcoming
                  : `QIWE Code ${release.version}`
              }}</NuxtLink>
            </h2>
            <p class="release-status" :data-status="release.status">
              {{ messages.releaseNotes.status[release.status] }}
            </p>
            <time v-if="release.publishedAt" :datetime="release.publishedAt">{{
              publishedDate(release.publishedAt)
            }}</time>
          </header>
          <p v-if="release.status === 'prepared'" class="preview-note">
            {{ messages.releaseNotes.preview }}
          </p>
          <div class="entry-content">
            <section
              v-for="section in release.sections"
              :key="section.category"
              class="release-category"
            >
              <component :is="version ? 'h2' : 'h3'" class="category-title">{{
                messages.releaseNotes.categories[section.category]
              }}</component>
              <ul>
                <li v-for="item in section.items" :key="item.id">
                  {{ releaseItemLabel(item, locale) }}
                </li>
              </ul>
            </section>
          </div>
          <div v-if="release.tags.length || release.source" class="release-links">
            <a v-for="tag in release.tags" :key="tag" :href="`${repository}/releases/tag/${tag}`"
              >{{ tagLabel(tag) }}<SiteIcon name="arrow"
            /></a>
            <a v-if="release.source" :href="`${repository}/commit/${release.source}`"
              >{{ messages.releaseNotes.changes }}<SiteIcon name="arrow"
            /></a>
          </div>
        </article>
      </div>
    </article>
  </DocsLayout>
</template>
