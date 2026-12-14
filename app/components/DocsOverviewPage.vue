<script setup lang="ts">
import { useSite } from '~/i18n'
import { docsGroups, type DocsGroups } from '~/docs'
const { messages, docsPath, canonical } = useSite()

const groupIcons = {
  start: 'folder',
  workspace: 'spaces',
  tools: 'terminal',
  modules: 'code',
  automation: 'pipeline',
  releases: 'branch',
} satisfies Record<keyof DocsGroups, string>

useHead(() => ({
  title: messages.docs.metaTitle,
}))
useSeoMeta({
  description: () => messages.docs.overview.description,
  ogTitle: () => messages.docs.metaTitle,
  ogDescription: () => messages.docs.overview.description,
  ogType: 'website',
  ogUrl: canonical,
})

const groups = computed(() =>
  docsGroups.map((group) => ({
    key: group.key,
    icon: groupIcons[group.key],
    label: messages.docs.groups[group.key],
    items: group.items.map((item) => ({
      item,
      path: item === 'overview' ? docsPath() : docsPath(item),
      label:
        item === 'overview'
          ? messages.docs.overview.label
          : item === 'release-notes'
            ? messages.releaseNotes.label
            : messages.docs.pages[item].label,
      description:
        item === 'overview'
          ? messages.docs.overview.description
          : item === 'release-notes'
            ? messages.releaseNotes.description
            : messages.docs.pages[item].description,
    })),
  })),
)
</script>

<template>
  <DocsLayout :messages="messages" slug="overview">
    <article class="docs-article">
      <header class="docs-lead docs-lead--blue">
        <h1>{{ messages.docs.overview.title }}</h1>
        <p class="section-description">{{ messages.docs.overview.description }}</p>
      </header>
      <p class="docs-intro">{{ messages.docs.overview.intro }}</p>
      <section v-for="group in groups" :key="group.key" class="docs-section overview-section">
        <h2 class="overview-heading">
          <span class="group-icon" :class="`group-icon--${group.key}`"
            ><SiteIcon :name="group.icon"
          /></span>
          {{ group.label }}
        </h2>
        <div class="overview-grid">
          <NuxtLink
            v-for="item in group.items"
            :key="item.item"
            class="overview-item"
            :to="item.path"
          >
            <span class="overview-label">{{ item.label }}<SiteIcon name="arrow" /></span>
            <span class="overview-text">{{ item.description }}</span>
          </NuxtLink>
        </div>
      </section>
    </article>
  </DocsLayout>
</template>
