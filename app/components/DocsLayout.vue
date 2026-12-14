<script setup lang="ts">
import { useSite } from '~/i18n'
import { docsGroups, type DocsNavItem } from '~/docs'
import type { Messages } from '~/i18n'
const { docsPath } = useSite()

const props = withDefaults(
  defineProps<{
    messages: Messages
    slug?: DocsNavItem
  }>(),
  { slug: undefined },
)

const mobileMenu = useTemplateRef<HTMLDetailsElement>('mobileMenu')
const mobileToggle = useTemplateRef<HTMLElement>('mobileToggle')

function closeMobileMenu(returnFocus = false) {
  if (!mobileMenu.value?.open) return
  mobileMenu.value.open = false
  if (returnFocus) mobileToggle.value?.focus()
}

const nav = computed(() =>
  docsGroups.map((group) => ({
    label: props.messages.docs.groups[group.key],
    items: group.items.map((item) => ({
      item,
      path: item === 'overview' ? docsPath() : docsPath(item),
      label:
        item === 'overview'
          ? props.messages.docs.overview.label
          : item === 'release-notes'
            ? props.messages.releaseNotes.label
            : props.messages.docs.pages[item].label,
      current: props.slug === item,
    })),
  })),
)
</script>

<template>
  <div class="documentation">
    <SiteHeader :messages="messages" section="docs" />
    <div class="shell docs-shell">
      <details ref="mobileMenu" class="docs-mobile" @keydown.esc="closeMobileMenu(true)">
        <summary ref="mobileToggle"><SiteIcon name="spaces" />{{ messages.docs.label }}</summary>
        <nav class="docs-nav" :aria-label="messages.docs.label">
          <div v-for="group in nav" :key="group.label" class="docs-group">
            <p class="docs-group-label">{{ group.label }}</p>
            <NuxtLink
              v-for="item in group.items"
              :key="item.item"
              :to="item.path"
              :aria-current="item.current ? 'page' : undefined"
              @click="closeMobileMenu()"
              >{{ item.label }}</NuxtLink
            >
          </div>
        </nav>
      </details>
      <aside class="docs-aside">
        <nav class="docs-nav" :aria-label="messages.docs.label">
          <div v-for="group in nav" :key="group.label" class="docs-group">
            <p class="docs-group-label">{{ group.label }}</p>
            <NuxtLink
              v-for="item in group.items"
              :key="item.item"
              :to="item.path"
              :aria-current="item.current ? 'page' : undefined"
              >{{ item.label }}</NuxtLink
            >
          </div>
        </nav>
      </aside>
      <main id="main" class="docs-main">
        <slot />
      </main>
    </div>
    <SiteFooter :messages="messages" />
  </div>
</template>
