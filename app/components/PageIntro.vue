<script setup lang="ts">
defineProps<{
  title: string
  description: string
  headingId?: string
  illustration?: 'project-folder' | 'keycaps'
}>()
const base = useRuntimeConfig().app.baseURL
</script>
<template>
  <header class="page-intro" :class="{ illustrated: illustration }">
    <div class="intro-copy">
      <h1 :id="headingId">{{ title }}</h1>
      <p>{{ description }}</p>
      <slot />
    </div>
    <img
      v-if="illustration"
      class="page-illustration"
      :src="`${base}images/${illustration}.webp`"
      alt=""
      width="240"
      height="180"
    />
  </header>
</template>
<style scoped>
.page-intro {
  isolation: isolate;
  position: relative;
  overflow: hidden;
  padding: clamp(26px, 4.8vw, 68px);
  border-radius: clamp(24px, 3vw, 42px);
  color: white;
  background: #1263eb;
}
.page-intro::after {
  content: '';
  position: absolute;
  z-index: -1;
  right: -12%;
  top: -170%;
  width: 52%;
  aspect-ratio: 0.8;
  border: 26px solid #ffffff12;
  border-radius: 35%;
  box-shadow:
    0 0 0 27px #ffffff0d,
    0 0 0 54px #ffffff0b;
  transform: rotate(27deg);
}
.intro-copy {
  position: relative;
  z-index: 1;
}
.illustrated .intro-copy {
  max-width: 74%;
}
h1 {
  margin: 0;
  font-size: clamp(40px, 6.5vw, 86px);
  line-height: 1;
  letter-spacing: -0.049em;
  font-weight: 780;
  overflow-wrap: anywhere;
}
p {
  max-width: 60ch;
  color: #f1f6ff;
  font-size: clamp(16px, 1.45vw, 20px);
  line-height: 1.48;
  margin: 14px 0 0;
}
.page-illustration {
  position: absolute;
  object-fit: contain;
  inset-block: 0;
  right: 3.5%;
  width: 21%;
  height: 76%;
  margin-block: auto;
  transform: rotate(7deg);
}
@media (max-width: 580px) {
  .illustrated .intro-copy {
    max-width: 100%;
  }
  .page-illustration {
    display: none;
  }
}
</style>
