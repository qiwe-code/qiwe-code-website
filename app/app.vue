<script setup lang="ts">
import { locales, localPath, languageOf, siteURL } from '~/locales'
const current = useRoute()
useHead(() => {
  const path = current.path.replace(/\/?$/, '/')
  const url = (language: (typeof locales)[number]) =>
    new URL(localPath(path, language), siteURL).href
  return {
    htmlAttrs: { lang: languageOf(path) },
    link: [
      { rel: 'canonical', href: url(languageOf(path)) },
      ...locales.map((hreflang) => ({ rel: 'alternate' as const, hreflang, href: url(hreflang) })),
      { rel: 'alternate', hreflang: 'x-default', href: url('ru') },
    ],
  }
})
if (import.meta.client && location.hostname === 'qiwe-code.ru') {
  let previousURL = location.href
  watch(
    () => current.fullPath.split('#')[0],
    () => {
      const { ym } = window as Window & { ym?: (...args: unknown[]) => void }
      ym?.(115090319, 'hit', location.href, { referer: previousURL })
      previousURL = location.href
    },
    { flush: 'post' },
  )
}
</script>

<template>
  <NuxtPage :page-key="(route) => route.path" />
</template>
