<script setup lang="ts">
import { messages, repository } from '~/i18n'

const languages = messages.languages
const guide = `${repository}/blob/main/docs/language-servers.md#project-language-packages`
</script>

<template>
  <section id="languages" class="languages section-space" aria-labelledby="languages-title">
    <h2 id="languages-title" class="section-title">{{ languages.title }}</h2>

    <div class="language-cards">
      <div class="language-card">
        <h3>{{ languages.primaryTitle }}</h3>
        <p>{{ languages.description }}</p>

        <ul class="primary-languages" role="list">
          <li
            v-for="language in languages.primary"
            :key="language.name"
            class="language-pill"
            :data-extension="language.extension"
          >
            <code class="language-extension">{{ language.extension }}</code>
            <strong>{{ language.name }}</strong>
          </li>
        </ul>
      </div>

      <div class="language-setup">
        <h3>{{ languages.setupTitle }}</h3>
        <p>{{ languages.setup }}</p>
        <a :href="guide">{{ languages.guide }} <SiteIcon name="arrow" /></a>
      </div>
    </div>

    <div class="support-groups">
      <div v-for="group in languages.groups" :key="group.title" class="support-group">
        <h3>{{ group.title }}</h3>
        <ul role="list">
          <li v-for="item in group.items" :key="item">{{ item }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.language-cards,
.support-groups {
  display: grid;
  gap: clamp(10px, 1.3vw, 18px);
}
.language-cards {
  grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
  margin-top: clamp(22px, 3.1vw, 40px);
}
.language-card,
.language-setup,
.support-group {
  border-radius: clamp(20px, 2.1vw, 30px);
  background: #f2f5f9;
}
.language-card,
.language-setup {
  padding: clamp(18px, 3vw, 39px);
}
.language-cards h3 {
  margin: 0;
  font-size: clamp(1.75rem, 3.1vw, 2.9rem);
  font-weight: 790;
  letter-spacing: -0.055em;
  line-height: 1;
  text-wrap: balance;
}
.language-cards p {
  max-width: 50ch;
  margin: 14px 0 0;
  font-size: clamp(0.975rem, 1.35vw, 1.14rem);
  line-height: 1.45;
}
.language-card p {
  color: var(--muted);
}
.primary-languages,
.support-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.primary-languages {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(7px, 1vw, 12px);
  margin-top: clamp(24px, 3.1vw, 40px);
}
.language-pill {
  display: flex;
  align-items: center;
  gap: clamp(6px, 0.9vw, 13px);
  padding: 5px clamp(7px, 1vw, 14px) 5px 5px;
  border-radius: 999px;
  background: #fff;
  box-shadow:
    0 1px 2px #172e4d0d,
    0 4px 8px #172e4d0a;
}
.language-extension {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: clamp(33px, 3.5vw, 48px);
  aspect-ratio: 1;
  border-radius: 50%;
  color: var(--extension-ink, #1c518e);
  background: var(--extension-surface, #e1efff);
  font-size: clamp(0.64rem, 1vw, 0.86rem);
  font-weight: 750;
}
.language-pill[data-extension='.js'] {
  --extension-ink: #644616;
  --extension-surface: #ffefc7;
}
.language-pill[data-extension='.py'] {
  --extension-ink: #285940;
  --extension-surface: #ddf3e6;
}
.language-pill[data-extension='.go'] {
  --extension-ink: #12596f;
  --extension-surface: #dff4f8;
}
.language-pill[data-extension='.rs'] {
  --extension-ink: #803b21;
  --extension-surface: #ffeadf;
}
.language-pill[data-extension='.php'] {
  --extension-ink: #523987;
  --extension-surface: #eee8ff;
}
.language-pill strong {
  font-size: clamp(0.83rem, 1.4vw, 1.21rem);
  font-weight: 720;
  letter-spacing: -0.025em;
}
.support-groups {
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1.28fr) minmax(0, 0.93fr) minmax(0, 0.94fr);
  margin-top: clamp(10px, 1.3vw, 18px);
}
.support-group {
  padding: clamp(14px, 1.9vw, 26px);
}
.support-group h3 {
  margin: 0 0 10px;
  font-size: clamp(1rem, 1.58vw, 1.39rem);
  font-weight: 760;
  letter-spacing: -0.035em;
  line-height: 1.15;
}
.support-group ul {
  display: flex;
  flex-wrap: wrap;
  gap: 3px 10px;
  color: var(--muted);
  font-size: 0.91rem;
  line-height: 1.5;
}
.support-group li:not(:last-child)::after {
  content: ',';
}
.language-setup {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  overflow: clip;
  color: #fff;
  background: var(--hero-blue);
}
.language-setup::before,
.language-setup::after {
  position: absolute;
  z-index: -1;
  width: 68%;
  aspect-ratio: 1.45;
  border: 2px solid #ffffff24;
  border-radius: clamp(26px, 4vw, 54px);
  background: #ffffff10;
  transform: rotate(-31deg);
  content: '';
  pointer-events: none;
}
.language-setup::before {
  right: -24%;
  bottom: -19%;
}
.language-setup::after {
  right: -17%;
  bottom: -29%;
}
.language-setup a {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  margin-top: auto;
  padding: 10px clamp(12px, 1.5vw, 20px);
  border-radius: 15px;
  color: #371c0d;
  background: #ffb15c;
  font-weight: 750;
}
.language-setup p {
  margin-bottom: 26px;
}
.language-setup a:hover {
  background: #ffc077;
}
.language-setup a:focus-visible {
  outline-color: #fff;
}
.language-setup svg {
  flex: none;
  width: 16px;
  height: 16px;
}
@media (max-width: 1080px) {
  .language-cards {
    grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  }
}
@media (max-width: 900px) {
  .support-groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .language-cards {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 520px) {
  .primary-languages {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
