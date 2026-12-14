<script setup lang="ts">
import { useSite } from '~/i18n'
import { docsSlugs } from '~/docs'
import { isReleaseVersion } from '~/release-notes'
const { docsPath, messages, local, locale } = useSite()

const props = defineProps<{ error: { url?: string; statusCode?: number } }>()

const {
  app,
  public: { releasePublications },
} = useRuntimeConfig()
useHead({ htmlAttrs: { lang: locale } })
useSeoMeta({
  robots: 'noindex',
  title: messages.error.metaTitle,
  description: messages.error.description,
})
const currentPath = ref<string>()
onMounted(() => {
  currentPath.value = window.location.pathname
})

// Old section pages moved under /docs/. Send their known addresses to the new pages.
const legacyTarget = computed(() => {
  const path = (currentPath.value ?? props.error?.url ?? '').split(/[?#]/, 1)[0] ?? ''
  const base = app.baseURL.replace(/\/$/, '')
  const url = base && path.startsWith(`${base}/`) ? path.slice(base.length) : path
  const formerLocale = /^\/(?:ru|es|en)(?=\/|$)/
  const plainPath = url.replace(formerLocale, '')
  const normalized = `${plainPath.replace(/\/$/, '')}/`
  if (url.startsWith('/ru/')) {
    const current = [
      '/',
      '/license/',
      '/roadmap/',
      '/docs/',
      ...docsSlugs.map((slug) => docsPath(slug)),
    ]
    if (current.includes(normalized)) return normalized
    const notes = normalized.match(/^\/docs\/release-notes\/(?:([^/]+)\/)?$/)
    if (notes && isReleaseVersion(notes[1], releasePublications)) return normalized
  }
  const match = plainPath.match(/^\/(cli|mcp|modules|external|releases)(?:\/([^/]+))?\/?$/)
  if (!match?.[1]) return null
  const slugs: Record<string, string> = {
    cli: 'cli',
    mcp: 'mcp',
    modules: 'module-development',
    external: 'deep-links',
    releases: 'release-notes',
  }
  const rest = match[2]
  if (rest && (match[1] !== 'releases' || !isReleaseVersion(rest, releasePublications))) return null
  return docsPath(slugs[match[1]]!, rest ? `${rest}/` : '')
})

onMounted(() => {
  if (legacyTarget.value) clearError({ redirect: legacyTarget.value })
})
</script>

<template>
  <div class="error-layout">
    <SiteHeader :messages="messages" section="error" />
    <main id="main" class="error-page shell">
      <PageIntro
        :title="legacyTarget ? messages.docs.label : messages.error.title"
        :description="legacyTarget ? messages.error.redirect : messages.error.description"
        illustration="project-folder"
      >
        <NuxtLink class="button" :to="legacyTarget ?? local('/')"
          >{{ legacyTarget ? messages.docs.label : messages.error.back }} <SiteIcon name="arrow"
        /></NuxtLink>
      </PageIntro>
    </main>
    <SiteFooter :messages="messages" />
  </div>
</template>

<style scoped>
.error-layout {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}
.error-page {
  flex: 1;
  padding-block: clamp(35px, 9vh, 96px);
}
.button {
  border-radius: 14px;
  margin-top: 23px;
}
</style>
