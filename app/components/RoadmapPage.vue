<script setup lang="ts">
import { messages, roadmapPath } from '~/i18n'

const siteURL = 'https://iwe-code.ru/'
const canonical = new URL(roadmapPath.slice(1), siteURL).href

useHead(() => ({
  htmlAttrs: { lang: 'en' },
  link: [{ rel: 'canonical', href: canonical }],
}))
useSeoMeta({
  title: () => `${messages.roadmap.nav} · QIWE Code`,
  description: () => messages.roadmap.description,
})
</script>

<template>
  <div>
    <SiteHeader :messages="messages" section="roadmap" />
    <main id="main" class="shell roadmap-page section-space">
      <RoadmapSection :messages="messages" />
    </main>
    <SiteFooter :messages="messages" />
  </div>
</template>

<style scoped>
.roadmap-page {
  padding-top: clamp(20px, 3vw, 42px);
  padding-bottom: 24px;
}
@media (max-width: 600px) {
  .roadmap-page {
    padding-top: 26px;
  }
}
</style>
