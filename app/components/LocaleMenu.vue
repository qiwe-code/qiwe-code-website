<script setup lang="ts">
import { languageNames, locales, localPath } from '~/locales'
import { useSite } from '~/i18n'
const { locale, messages } = useSite()
const route = useRoute()
const mounted = ref(false)
const picker = useTemplateRef<HTMLDetailsElement>('picker')
function dismiss(focus = false) {
  if (!picker.value?.open) return
  picker.value.open = false
  if (focus) picker.value.querySelector('summary')?.focus()
}
function outside(event: Event) {
  if (event.target instanceof Node && !picker.value?.contains(event.target)) dismiss()
}
onMounted(() => {
  mounted.value = true
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>
<template>
  <details ref="picker" class="locale" @keydown.esc="dismiss(true)">
    <summary :aria-label="messages.nav.locale + ' · ' + languageNames[locale]">
      <svg
        width="17"
        height="17"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="8.5" />
        <ellipse cx="10" cy="10" rx="3.8" ry="8.5" />
        <path d="M2 10h16" />
      </svg>
      {{ locale.toUpperCase() }}
    </summary>
    <nav :aria-label="messages.nav.locale">
      <NuxtLink
        v-for="code in locales"
        :key="code"
        :lang="code"
        :hreflang="code"
        :to="{
          path: localPath(route.path.replace(/\/?$/, '/'), code),
          query: mounted ? route.query : undefined,
          hash: mounted ? route.hash : undefined,
        }"
        :aria-current="code === locale ? 'page' : undefined"
        @click="dismiss()"
        >{{ languageNames[code] }}<span v-if="code === locale" aria-hidden="true">✓</span></NuxtLink
      >
    </nav>
  </details>
</template>
<style scoped>
.locale {
  position: relative;
  font-size: 14px;
  font-weight: 650;
}
summary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  min-height: 40px;
  border-radius: 30px;
  cursor: pointer;
}
summary::-webkit-details-marker {
  display: none;
}
summary:hover,
.locale[open] summary {
  background: color-mix(in srgb, currentColor 12%, transparent);
}
nav {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 166px;
  padding: 6px;
  background: white;
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: 0 14px 40px #0b285b29;
}
a {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  border-radius: 12px;
}
a:hover,
a[aria-current] {
  color: var(--accent);
  background: var(--surface);
}
@media (max-width: 600px) {
  nav {
    right: -40px;
  }
}
</style>
