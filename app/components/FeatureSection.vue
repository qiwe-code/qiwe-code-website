<script setup lang="ts">
import type { Messages } from '~/i18n'

defineProps<{ messages: Messages }>()
</script>

<template>
  <section id="features" class="features section-space" aria-labelledby="features-title">
    <ScrollReveal class="feature-heading">
      <h2 id="features-title" class="section-title preserve-lines">
        {{ messages.features.title }}
      </h2>
      <p class="section-description">{{ messages.features.description }}</p>
    </ScrollReveal>
    <div class="feature-list">
      <ScrollReveal
        v-for="(feature, index) in messages.features.items"
        :key="feature.icon"
        as="article"
        class="feature"
        :class="`feature--${feature.icon}`"
        :delay="(index % 2) * 65"
      >
        <div class="feature-copy">
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
        </div>
        <FeatureIllustration :kind="feature.icon" />
      </ScrollReveal>
    </div>
  </section>
</template>

<style scoped>
.features {
  color: #15232d;
  background: #fff;
}
.feature-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 40px;
}
.feature-heading .section-title {
  font-size: clamp(2.7rem, 5.2vw, 4.85rem);
  line-height: 0.97;
  letter-spacing: -0.065em;
  font-weight: 680;
}
.feature-heading .section-description {
  color: #44545f;
  font-size: clamp(1rem, 1.25vw, 1.19rem);
  line-height: 1.46;
  max-width: 31ch;
  margin: 0 0 0.25em;
}
.feature-list {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: clamp(12px, 1.6vw, 22px);
  margin-top: clamp(32px, 4.6vw, 68px);
}
.feature {
  display: flex;
  flex-direction: column;
  grid-column: span 7;
  min-height: 350px;
  isolation: isolate;
  overflow: hidden;
  border-radius: clamp(24px, 2.5vw, 38px);
  background: var(--card-surface);
}
.feature--spaces,
.feature--branch,
.feature--server {
  grid-column: span 5;
}
.feature--code {
  --card-surface: #e5f2ff;
}
.feature--spaces {
  --card-surface: #e0f5e9;
}
.feature--branch {
  --card-surface: #eeeaff;
}
.feature--terminal {
  --card-surface: #fff2ce;
}
.feature--pipeline {
  --card-surface: #ffeadf;
}
.feature--server {
  --card-surface: #e4f2f2;
}
.feature-copy {
  z-index: 1;
  padding: clamp(24px, 2.6vw, 40px) clamp(24px, 3vw, 44px) 4px;
}
.feature h3 {
  font-size: clamp(1.65rem, 2.7vw, 2.7rem);
  font-weight: 650;
  line-height: 1.05;
  letter-spacing: -0.052em;
  margin: 0;
  text-wrap: balance;
}
.feature p {
  max-width: 43ch;
  color: #3b4c56;
  font-size: clamp(0.96rem, 1.12vw, 1.1rem);
  line-height: 1.48;
  margin: 0.72em 0 0;
}
@media (max-width: 790px) {
  .feature-heading {
    display: block;
  }
  .feature-heading .section-description {
    margin-top: 16px;
    max-width: 41ch;
  }
  .feature-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .feature {
    grid-column: span 1;
    min-height: 320px;
  }
}
@media (max-width: 620px) {
  .feature-list {
    grid-template-columns: minmax(0, 1fr);
  }
  .feature {
    min-height: 300px;
  }
}
</style>
