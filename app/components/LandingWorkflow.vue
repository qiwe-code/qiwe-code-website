<script setup lang="ts">
import { useSite } from '~/i18n'
const { messages } = useSite()

const selected = ref(0)
const base = useRuntimeConfig().app.baseURL
const views = [
  { file: 'search', alt: messages.preview.altSearch, height: 1840 },
  { file: 'workspace', alt: messages.preview.altWorkspace, height: 2000 },
  { file: 'comparison', alt: messages.preview.altComparison, height: 1840 },
] as const
const preview = computed(() => views[selected.value] ?? views[2])
</script>

<template>
  <section id="workflow" class="workflow section-space" aria-labelledby="workflow-title">
    <ScrollReveal>
      <h2 id="workflow-title" class="section-title">{{ messages.workflow.title }}</h2>
      <p class="section-description">{{ messages.workflow.description }}</p>
    </ScrollReveal>
    <div class="workflow-layout">
      <div class="steps">
        <button
          v-for="(step, index) in messages.workflow.items"
          :key="step.title"
          class="step"
          type="button"
          :aria-pressed="selected === index"
          aria-controls="workflow-preview"
          @click="selected = index"
        >
          <span class="step-number" aria-hidden="true">{{ index + 1 }}</span>
          <span
            ><strong>{{ step.title }}</strong
            ><span class="step-copy">{{ step.description }}</span></span
          >
        </button>
      </div>
      <ScrollReveal id="workflow-preview" as="figure" class="workflow-preview" variant="wipe">
        <div class="workflow-screen">
          <img
            :key="preview.file"
            :src="`${base}images/${preview.file}-en.webp`"
            :alt="preview.alt"
            width="2880"
            :height="preview.height"
            loading="lazy"
          />
        </div>
        <figcaption>{{ messages.workflow.items[selected]?.view }}</figcaption>
      </ScrollReveal>
    </div>
  </section>
</template>

<style scoped>
.workflow {
  padding-top: 0;
}
.workflow .section-description {
  max-width: 610px;
  margin-top: 15px;
}
.workflow-layout {
  display: grid;
  grid-template-columns: minmax(270px, 0.72fr) minmax(0, 1.3fr);
  gap: clamp(20px, 4vw, 62px);
  align-items: center;
  margin-top: 42px;
}
.steps {
  display: grid;
  gap: 8px;
}
.step {
  border: 0;
  color: var(--text);
  background: transparent;
  padding: 19px;
  border-radius: 21px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  text-align: left;
  cursor: pointer;
  transition: background 180ms;
}
.step:hover {
  background: #f5f7fa;
}
.step[aria-pressed='true'] {
  background: #e9f1ff;
}
.step-number {
  display: grid;
  flex: none;
  place-items: center;
  height: 32px;
  width: 32px;
  border-radius: 50%;
  background: #edf0f5;
  font-weight: 740;
}
.step[aria-pressed='true'] .step-number {
  background: var(--hero-blue);
  color: white;
}
.step strong {
  display: block;
  font-size: clamp(18px, 2vw, 23px);
  line-height: 1.3;
  letter-spacing: -0.045em;
}
.step-copy {
  display: block;
  font-size: 15px;
  line-height: 1.5;
  color: var(--muted);
  margin-top: 5px;
}
.workflow-preview {
  background: #e1ebfb;
  padding: clamp(14px, 2.2vw, 35px);
  border-radius: 30px;
}
.workflow-screen {
  aspect-ratio: 1.44;
  display: grid;
  place-items: center;
  background: #1b1e21;
  overflow: hidden;
  border-radius: 9px;
  box-shadow: 0 9px 22px #1f354c24;
}
.workflow-screen img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  animation: screen-in 260ms ease-out;
}
figcaption {
  font-size: 13px;
  text-align: center;
  margin-top: 15px;
  color: #42566e;
}
@keyframes screen-in {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 1;
  }
}
@media (max-width: 800px) {
  .workflow-layout {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .step {
    padding: 13px;
  }
  .workflow-preview {
    border-radius: 20px;
  }
}
</style>
