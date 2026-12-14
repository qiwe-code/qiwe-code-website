<script setup lang="ts">
import { useSite } from '~/i18n'
import { repository, type Messages } from '~/i18n'
const { docsPath, roadmapPath, local } = useSite()

const { messages, section = 'home' } = defineProps<{
  messages: Messages
  section?: 'home' | 'docs' | 'license' | 'roadmap' | 'error' | 'discovery'
}>()

const base = useRuntimeConfig().app.baseURL
const marker = useTemplateRef<HTMLElement>('marker')
const menu = useTemplateRef<HTMLDetailsElement>('menu')
const menuToggle = useTemplateRef<HTMLElement>('menuToggle')
const scrolled = shallowRef(false)
let observer: IntersectionObserver | undefined
const homeAnchor = (id: string) => (section === 'home' ? `#${id}` : local(`/#${id}`))
const links = computed(() => [
  { href: homeAnchor('features'), text: messages.nav.features },
  { href: homeAnchor('workflow'), text: messages.nav.workflow },
  { href: homeAnchor('languages'), text: messages.nav.languages },
  { href: roadmapPath, current: section === 'roadmap', text: messages.roadmap.nav },
  { href: docsPath(), current: section === 'docs', text: messages.docs.label },
  { href: repository, text: 'GitHub' },
])

function closeMenu(returnFocus = false) {
  if (!menu.value?.open) return
  menu.value.open = false
  if (returnFocus) menuToggle.value?.focus()
}

function closeOnOutsideClick(event: PointerEvent) {
  if (event.target instanceof Node && !menu.value?.contains(event.target)) closeMenu()
}

onMounted(() => {
  if (marker.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      scrolled.value = !entry?.isIntersecting
    })
    observer.observe(marker.value)
  }
  document.addEventListener('pointerdown', closeOnOutsideClick)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.removeEventListener('pointerdown', closeOnOutsideClick)
})
</script>

<template>
  <a class="skip-link" href="#main">{{ messages.nav.skip }}</a>
  <div ref="marker" class="scroll-marker" aria-hidden="true" />
  <header class="landing-header" :class="{ scrolled }">
    <div class="header-inner shell">
      <NuxtLink class="wordmark" :to="local('/')" :aria-label="messages.nav.home">
        <img :src="`${base}images/brand-mark.webp`" width="38" height="38" alt="" />
        <span>QIWE Code</span>
      </NuxtLink>
      <nav class="desktop-links" :aria-label="messages.nav.primary">
        <NuxtLink
          v-for="link in links"
          :key="link.href"
          :to="link.href"
          :aria-current="link.current ? 'page' : undefined"
          >{{ link.text }}</NuxtLink
        >
      </nav>
      <div class="header-actions">
        <LocaleMenu />
        <NuxtLink class="header-download" :to="homeAnchor('download')"
          >{{ messages.nav.download }} <SiteIcon name="download"
        /></NuxtLink>
        <details ref="menu" class="mobile-menu" @keydown.esc="closeMenu(true)">
          <summary ref="menuToggle" :aria-label="messages.nav.menu"><span /><span /></summary>
          <nav :aria-label="messages.nav.primary">
            <NuxtLink
              v-for="link in links"
              :key="link.href"
              :to="link.href"
              :aria-current="link.current ? 'page' : undefined"
              @click="closeMenu()"
              >{{ link.text }}</NuxtLink
            >
            <NuxtLink :to="homeAnchor('download')" @click="closeMenu()">{{
              messages.nav.download
            }}</NuxtLink>
          </nav>
        </details>
      </div>
    </div>
  </header>
</template>

<style scoped>
.scroll-marker {
  height: 1px;
  margin-bottom: -1px;
}
.landing-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--hero-blue);
  color: white;
  transition:
    background 180ms,
    color 180ms,
    box-shadow 180ms;
}
.header-inner {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  min-height: 78px;
  gap: 30px;
}
.wordmark,
.desktop-links,
.header-actions,
.header-download {
  display: flex;
  align-items: center;
}
.wordmark {
  justify-self: start;
  gap: 9px;
  letter-spacing: -0.07em;
  font-size: 26px;
  font-weight: 800;
  line-height: 1;
}
.wordmark img {
  border-radius: 10px;
}
.desktop-links {
  justify-content: center;
  gap: clamp(14px, calc(6vw - 54px), 30px);
}
.desktop-links a {
  font-size: 14px;
  font-weight: 650;
}
.landing-header a:hover {
  color: inherit;
}
.desktop-links a[aria-current='page'],
.mobile-menu a[aria-current='page'] {
  text-decoration: underline;
  text-underline-offset: 5px;
}
.desktop-links a:hover {
  text-decoration: underline;
  text-underline-offset: 5px;
}
.header-actions {
  justify-self: end;
  gap: 8px;
}
.header-download {
  border: 1px solid #ffffff80;
  border-radius: 100px;
  min-height: 40px;
  padding: 0 16px;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  transition: background 180ms;
}
.header-download:hover {
  background: #ffffff24;
}
.header-download svg {
  width: 16px;
  height: 16px;
}
.landing-header.scrolled {
  background: white;
  color: var(--text);
  box-shadow: 0 1px 0 var(--line);
}
.scrolled .header-download {
  background: var(--hero-blue);
  color: white;
  border-color: transparent;
}
.scrolled .header-download:hover {
  background: #0a51cd;
  color: white;
}
.mobile-menu {
  display: none;
}
.landing-header :focus-visible {
  outline-color: currentColor;
}
@media (max-width: 1150px) {
  .header-inner {
    display: flex;
    justify-content: space-between;
    min-height: 64px;
    gap: 12px;
  }
  .desktop-links {
    display: none;
  }
  .wordmark {
    font-size: 23px;
  }
  .wordmark img {
    width: 32px;
    height: 32px;
  }
  .mobile-menu {
    display: block;
  }
  .mobile-menu summary {
    width: 40px;
    height: 40px;
    display: grid;
    align-content: center;
    justify-content: center;
    gap: 5px;
    cursor: pointer;
    border-radius: 50%;
    border: 1px solid currentColor;
  }
  .mobile-menu summary::-webkit-details-marker {
    display: none;
  }
  .mobile-menu summary span {
    width: 16px;
    height: 2px;
    background: currentColor;
    transition: transform 160ms;
  }
  .mobile-menu[open] summary span:first-child {
    transform: translateY(3.5px) rotate(45deg);
  }
  .mobile-menu[open] summary span:last-child {
    transform: translateY(-3.5px) rotate(-45deg);
  }
  .mobile-menu nav {
    position: absolute;
    top: calc(100% + 4px);
    inset-inline: 16px;
    background: white;
    color: var(--text);
    border: 1px solid var(--line);
    padding: 8px;
    border-radius: 20px;
    box-shadow: 0 14px 40px #0b285b29;
  }
  .mobile-menu nav a {
    display: block;
    padding: 13px 14px;
    border-radius: 12px;
    font-weight: 650;
  }
  .mobile-menu nav a:hover {
    background: var(--surface);
  }
}
@media (max-width: 480px) {
  .header-download {
    display: none;
  }
  .wordmark {
    font-size: 20px;
    gap: 6px;
  }
  .header-inner {
    gap: 4px;
  }
}
</style>
