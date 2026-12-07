<script setup lang="ts">
import { messages, repository } from '~/i18n'

const languages = messages.languages
const guide = `${repository}/blob/main/docs/language-servers.md#project-language-packages`
</script>

<template>
  <section id="languages" class="languages section-space" aria-labelledby="languages-title">
    <div class="language-heading">
      <h2 id="languages-title" class="section-title">{{ languages.title }}</h2>
      <p class="section-description">{{ languages.description }}</p>
    </div>

    <div class="language-panel">
      <ul class="primary-languages" role="list">
        <li
          v-for="language in languages.primary"
          :key="language.name"
          class="language-tile"
          :data-extension="language.extension"
        >
          <code class="language-extension">{{ language.extension }}</code>
          <strong>{{ language.name }}</strong>
        </li>
      </ul>

      <div class="support-groups">
        <div v-for="group in languages.groups" :key="group.title" class="support-group">
          <h3>{{ group.title }}</h3>
          <ul role="list">
            <li v-for="item in group.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>

      <div class="language-setup">
        <p>{{ languages.setup }}</p>
        <a :href="guide">{{ languages.guide }} <SiteIcon name="arrow" /></a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.language-heading {
  display: grid;
  grid-template-columns: 1fr minmax(0, 34ch);
  align-items: end;
  gap: 24px;
  margin-bottom: clamp(28px, 4vw, 48px);
}
.language-heading .section-description {
  margin: 0;
}
.language-panel {
  padding: clamp(16px, 3.1vw, 42px);
  border: 1px solid #dfebfc;
  border-radius: clamp(24px, 3.2vw, 42px);
  background: #f1f6ff;
}
.primary-languages,
.support-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.primary-languages {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: clamp(8px, 1vw, 14px);
}
.language-tile {
  display: grid;
  align-content: space-between;
  justify-items: start;
  gap: clamp(13px, 2vw, 25px);
  padding: clamp(12px, 1.6vw, 21px);
  border: 1px solid #dce7f5;
  border-radius: clamp(13px, 1.7vw, 22px);
  background: #fff;
}
.language-extension {
  padding: 5px 9px;
  border-radius: 8px;
  color: var(--extension-ink, #1c518e);
  background: var(--extension-surface, #e1efff);
  font-size: 14px;
  font-weight: 700;
}
.language-tile[data-extension='.js'] {
  --extension-ink: #644616;
  --extension-surface: #ffefc7;
}
.language-tile[data-extension='.py'] {
  --extension-ink: #285940;
  --extension-surface: #ddf3e6;
}
.language-tile[data-extension='.go'] {
  --extension-ink: #12596f;
  --extension-surface: #dff4f8;
}
.language-tile[data-extension='.rs'] {
  --extension-ink: #803b21;
  --extension-surface: #ffeadf;
}
.language-tile[data-extension='.php'] {
  --extension-ink: #523987;
  --extension-surface: #eee8ff;
}
.language-tile strong {
  font-size: clamp(1rem, 1.7vw, 1.5rem);
  font-weight: 720;
  letter-spacing: -0.04em;
}
.support-groups {
  display: grid;
  grid-template-columns: 1.42fr 1.25fr 1fr 0.95fr;
  gap: clamp(18px, 3.3vw, 46px);
  margin-top: clamp(25px, 3.2vw, 39px);
}
.support-group h3 {
  margin: 0 0 9px;
  font-size: 1rem;
  font-weight: 730;
  letter-spacing: -0.025em;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 22px;
  margin-top: clamp(22px, 3.1vw, 36px);
  padding-top: clamp(16px, 2.1vw, 24px);
  border-top: 1px solid #d6e2f3;
  font-size: 0.94rem;
}
.language-setup p {
  margin: 0;
  color: var(--muted);
  line-height: 1.45;
}
.language-setup a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--accent);
  font-weight: 720;
}
.language-setup a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.language-setup svg {
  width: 16px;
  height: 16px;
}
@media (max-width: 900px) {
  .primary-languages {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .support-groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .language-heading {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .language-heading .section-description {
    max-width: 42ch;
  }
  .primary-languages {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
