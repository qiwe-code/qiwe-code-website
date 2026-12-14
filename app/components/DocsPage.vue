<script setup lang="ts">
import { useSite } from '~/i18n'
import { sections, relatedDocs } from '~/discovery'
import type { DocsSlug } from '~/docs'
const { messages, docsPath, canonical, local } = useSite()

const props = defineProps<{ slug: DocsSlug }>()

const page = computed(() => messages.docs.pages[props.slug])
useHead(() => ({
  title: page.value.metaTitle,
}))
useSeoMeta({
  description: () => page.value.description,
  ogTitle: () => page.value.metaTitle,
  ogDescription: () => page.value.description,
  ogType: 'website',
  ogUrl: canonical,
})
</script>

<template>
  <DocsLayout :messages="messages" :slug="slug">
    <article class="docs-article">
      <header class="docs-lead">
        <h1>{{ page.title }}</h1>
        <p class="section-description">{{ page.description }}</p>
      </header>
      <p class="docs-intro">{{ page.intro }}</p>
      <section v-for="(section, index) in page.sections" :key="index" class="docs-section">
        <h2>{{ section.heading }}</h2>
        <p v-for="(paragraph, pIndex) in section.paragraphs" :key="pIndex">{{ paragraph }}</p>
        <ul v-if="section.bullets?.length" class="docs-list">
          <li v-for="(bullet, bIndex) in section.bullets" :key="bIndex">{{ bullet }}</li>
        </ul>
        <ol v-if="section.steps?.length" class="docs-list">
          <li v-for="(step, sIndex) in section.steps" :key="sIndex">{{ step }}</li>
        </ol>
        <dl
          v-if="section.table"
          class="docs-table"
          :class="{ 'docs-table--stacked': section.table.kind === 'command' }"
        >
          <template v-for="(row, rIndex) in section.table.rows" :key="rIndex">
            <dt>
              <code v-if="section.table.kind !== 'text'">{{ row.term }}</code>
              <template v-else>{{ row.term }}</template>
            </dt>
            <dd>{{ row.text }}</dd>
          </template>
        </dl>
        <template v-if="section.codes?.length">
          <template v-for="(code, cIndex) in section.codes" :key="cIndex">
            <h3 v-if="code.label">{{ code.label }}</h3>
            <pre class="docs-code"><code>{{ code.text }}</code></pre>
          </template>
        </template>
        <div v-if="section.links?.length" class="docs-links">
          <NuxtLink
            v-for="(link, lIndex) in section.links"
            :key="lIndex"
            class="text-link"
            :to="link.page ? docsPath(link.page) : link.href && local(link.href)"
            >{{ link.text }} <SiteIcon name="arrow"
          /></NuxtLink>
        </div>
      </section>
      <div class="docs-links">
        <NuxtLink
          v-for="key in sections.features.filter((k) => relatedDocs[k] === slug)"
          :key="key"
          class="text-link"
          :to="local('/features/' + key + '/')"
          >{{ messages.articles[key].title }} <SiteIcon name="arrow"
        /></NuxtLink>
      </div>
    </article>
  </DocsLayout>
</template>
