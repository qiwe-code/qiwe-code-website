<script setup lang="ts">
import { docsPath, licensePath, releases, repository, type Messages } from '~/i18n'
import { releaseNotesPath } from '~/release-notes'

defineProps<{ messages: Messages }>()
const base = useRuntimeConfig().app.baseURL
</script>

<template>
  <footer class="site-footer shell">
    <div class="footer-product">
      <NuxtLink to="/" class="footer-brand" :aria-label="messages.nav.home"
        ><img :src="`${base}images/brand-mark.webp`" width="36" height="36" alt="" />QIWE
        Code</NuxtLink
      >
      <p>{{ messages.footer.description }}</p>
    </div>
    <nav class="footer-nav" :aria-label="messages.footer.source">
      <a :href="repository">{{ messages.footer.source }}</a>
      <NuxtLink :to="docsPath()">{{ messages.docs.label }}</NuxtLink>
      <NuxtLink :to="releaseNotesPath()">{{ messages.releaseNotes.label }}</NuxtLink>
      <a :href="releases">{{ messages.footer.releases }}</a>
      <NuxtLink :to="licensePath">{{ messages.license.label }}</NuxtLink>
    </nav>
    <p class="developer">
      {{ messages.footer.developer }}
      <a href="https://vamez.ru">vamez.ru <SiteIcon name="arrow" /></a>
    </p>
  </footer>
</template>

<style scoped>
.site-footer {
  display: grid;
  grid-template-columns: minmax(210px, 1fr) minmax(260px, 1.3fr) auto;
  gap: clamp(20px, 4vw, 60px);
  align-items: start;
  padding-block: clamp(30px, 4vw, 52px);
  border-top: 1px solid var(--line);
  color: var(--text);
}
.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  line-height: 1;
  font-size: 25px;
  font-weight: 770;
  letter-spacing: -0.06em;
}
.footer-brand img {
  border-radius: 9px;
}
.footer-product p {
  margin: 8px 0 0;
  max-width: 34ch;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}
.footer-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  align-items: center;
  padding-block: 9px;
}
.footer-nav a,
.developer a {
  font-size: 14px;
  font-weight: 650;
  color: #214674;
}
.footer-nav a:hover,
.developer a:hover {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.developer {
  margin: 0;
  font-size: 13px;
  padding-top: 9px;
  color: var(--muted);
}
.developer a {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.developer svg {
  width: 13px;
  height: 13px;
}
@media (max-width: 850px) {
  .site-footer {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .developer {
    grid-column: 1/-1;
    padding-top: 0;
  }
}
@media (max-width: 540px) {
  .site-footer {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .footer-nav {
    padding: 0;
  }
}
</style>
