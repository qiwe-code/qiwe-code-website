<script setup lang="ts">
if (import.meta.client && location.hostname === 'qiwe-code.ru') {
  const route = useRoute()
  let previousURL = location.href
  watch(
    () => route.fullPath.split('#')[0],
    () => {
      const { ym } = window as Window & { ym?: (...args: unknown[]) => void }
      ym?.(115090319, 'hit', location.href, { referer: previousURL })
      previousURL = location.href
    },
    { flush: 'post' },
  )
}
</script>

<template>
  <NuxtPage />
</template>
