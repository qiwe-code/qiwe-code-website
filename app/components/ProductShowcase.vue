<script setup lang="ts">
import type { Messages } from '~/i18n'

const { messages } = defineProps<{ messages: Messages }>()
const selected = shallowRef('workspace')
const base = useRuntimeConfig().app.baseURL
const tabs = computed(() => [
  {
    id: 'workspace',
    title: messages.preview.workspace,
    alt: messages.preview.altWorkspace,
    width: 2880,
    height: 2000,
  },
  {
    id: 'search',
    title: messages.preview.search,
    alt: messages.preview.altSearch,
    width: 2880,
    height: 1840,
  },
  {
    id: 'history',
    title: messages.preview.history,
    alt: messages.preview.altHistory,
    width: 2880,
    height: 1840,
  },
  {
    id: 'comparison',
    title: messages.preview.comparison,
    alt: messages.preview.altComparison,
    width: 2880,
    height: 1840,
  },
  {
    id: 'settings',
    title: messages.preview.settings,
    alt: messages.preview.altSettings,
    width: 2880,
    height: 1840,
  },
])
</script>

<template>
  <figure id="preview" class="showcase">
    <div class="showcase-toolbar">
      <div class="preview-options" role="group" :aria-label="messages.preview.label">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          :aria-pressed="selected === tab.id"
          aria-controls="product-preview"
          @click="selected = tab.id"
        >
          {{ tab.title }}
        </button>
      </div>
    </div>
    <div class="preview-stage">
      <ScrollReveal id="product-preview" class="preview-image">
        <template v-for="tab in tabs" :key="tab.id">
          <img
            v-show="selected === tab.id"
            :src="`${base}images/${tab.id}-en.webp`"
            :alt="tab.alt"
            :width="tab.width"
            :height="tab.height"
            :loading="tab.id === 'workspace' ? 'eager' : 'lazy'"
            :fetchpriority="tab.id === 'workspace' ? 'high' : 'auto'"
          />
        </template>
      </ScrollReveal>
    </div>
    <figcaption>{{ messages.preview.caption }}</figcaption>
  </figure>
</template>

<style scoped>
.showcase {
  position: relative;
  width: min(100%, 1020px);
  margin: clamp(28px, 2.75vw, 47px) auto 0;
  padding-bottom: clamp(25px, 3.5vw, 54px);
}
.showcase-toolbar {
  display: flex;
  justify-content: center;
  padding-bottom: 14px;
}
.preview-options {
  display: flex;
  align-items: stretch;
  gap: 4px;
  padding: 4px;
  max-width: 100%;
  background: #074ab9;
  border-radius: 100px;
  overflow-x: auto;
  scrollbar-width: thin;
}
.preview-options button {
  border: 0;
  border-radius: 100px;
  padding: 9px 14px;
  color: #fff;
  background: transparent;
  font-weight: 650;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 180ms,
    color 180ms;
}
.preview-options button:hover {
  background: #ffffff24;
}
.preview-options button[aria-pressed='true'] {
  background: white;
  color: #124189;
}
.preview-options button:focus-visible {
  outline-offset: -3px;
  outline-color: #ffb650;
}
.preview-stage {
  padding: clamp(5px, 0.8vw, 12px);
  border-radius: clamp(15px, 2.2vw, 32px);
  background: #a7caff;
  box-shadow: 0 18px 60px #07347d3d;
}
.preview-image {
  aspect-ratio: 1.44;
  overflow: hidden;
  border-radius: clamp(9px, 1.4vw, 20px);
  background: #212121;
}
.preview-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  animation: change-view 240ms ease-out;
}
.showcase figcaption {
  margin-top: 15px;
  text-align: center;
  font-size: 12px;
  color: #e4edff;
}
@keyframes change-view {
  from {
    opacity: 0.7;
  }
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .preview-image.reveal-rise {
    transform: none;
  }
  .preview-image.reveal-rise[data-reveal-state='pending'] {
    transform: translateY(6%) scale(0.92);
  }
  @starting-style {
    .preview-image.reveal-rise[data-reveal-state='visible'] {
      opacity: 0;
      transform: translateY(6%) scale(0.92);
    }
  }
}
@supports ((animation-timeline: view()) and (animation-range: entry)) {
  @media (prefers-reduced-motion: no-preference) {
    .preview-stage {
      transform-origin: center top;
      animation: preview-settle auto linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 80%;
    }
    .preview-image.reveal-rise[data-reveal-state] {
      opacity: 1;
      transform: none;
      transition: none;
    }
    @media (max-width: 650px) {
      .preview-stage {
        animation-name: preview-fade;
      }
    }
  }
}
@keyframes preview-settle {
  from {
    opacity: 0.86;
    transform: perspective(1400px) translate3d(0, 1%, -40px) rotateX(8deg) scale(0.98);
  }
  to {
    opacity: 1;
    transform: perspective(1400px) translate3d(0, 0, 0) rotateX(0) scale(1);
  }
}
@media (max-width: 650px) {
  .showcase {
    margin-top: 29px;
  }
  .preview-options {
    width: fit-content;
    justify-content: center;
    flex-wrap: wrap;
    border-radius: 17px;
  }
  .preview-options button {
    flex: none;
    padding: 7px 9px;
    font-size: 12px;
  }
}
@keyframes preview-fade {
  from {
    opacity: 0.9;
    transform: translateY(16px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
