<script setup lang="ts">
import { license as licenseText } from '../../.data/editor.json'
import { messages, licensePath, repository } from '~/i18n'

const siteURL = 'https://iwe-code.ru/'
const canonical = computed(() => new URL(licensePath.slice(1), siteURL).href)
useHead(() => ({
  htmlAttrs: { lang: 'en' },
  title: messages.license.metaTitle,
  link: [{ rel: 'canonical', href: canonical.value }],
}))
useSeoMeta({
  description: () => messages.license.description,
  ogTitle: () => messages.license.metaTitle,
  ogDescription: () => messages.license.description,
  ogType: 'website',
  ogUrl: () => canonical.value,
})
</script>

<template>
  <div>
    <SiteHeader :messages="messages" section="license" />
    <main id="main" class="shell license-page">
      <PageIntro
        :title="messages.license.title"
        :description="messages.license.description"
        illustration="project-folder"
      >
        <a class="license-source" :href="`${repository}/blob/main/LICENSE`"
          >{{ messages.license.source }} <SiteIcon name="arrow"
        /></a>
      </PageIntro>
      <pre class="license-text" lang="en" :aria-label="messages.license.fullText">{{
        licenseText
      }}</pre>
    </main>
    <SiteFooter :messages="messages" />
  </div>
</template>

<style scoped>
.license-page {
  padding-block: clamp(20px, 3vw, 42px) clamp(54px, 7vw, 105px);
}
.license-source {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 16px;
  border-radius: 99px;
  margin-top: 20px;
  background: #fff;
  color: #144b9c;
  font-size: 14px;
  font-weight: 700;
}
.license-source:hover {
  background: #e4efff;
  color: #103e82;
}
.license-source svg {
  width: 14px;
  height: 14px;
}
.license-text {
  max-width: 88ch;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font:
    400 clamp(13px, 1.2vw, 16px)/1.72 ui-monospace,
    monospace;
  color: var(--text);
  border: 1px solid var(--line);
  border-radius: 24px;
  background: #f7f9fc;
  margin: clamp(22px, 3.5vw, 48px) auto 0;
  padding: clamp(18px, 4vw, 54px);
}
</style>
