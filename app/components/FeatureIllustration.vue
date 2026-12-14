<script setup lang="ts">
import { useSite } from '~/i18n'
const { messages } = useSite()
defineProps<{ kind: string }>()

const base = useRuntimeConfig().app.baseURL
const stages = [
  { icon: 'code', label: messages.stages[0] },
  { icon: 'check', label: messages.stages[1] },
  { icon: 'server', label: messages.stages[2] },
]
</script>

<template>
  <div class="feature-art" :class="`art--${kind}`" aria-hidden="true">
    <div v-if="kind === 'code'" class="scene editor-scene">
      <div class="editor-crop">
        <img
          :src="`${base}images/workspace-en.webp`"
          width="2880"
          height="2000"
          alt=""
          decoding="async"
          loading="lazy"
        />
      </div>
      <div class="shortcut"><span class="keycap">⌘</span><span class="keycap">Z</span></div>
    </div>

    <div v-else-if="kind === 'spaces'" class="scene folders">
      <div class="folder folder-back" />
      <div class="folder folder-front"><i class="folder-dot" /><i class="folder-line" /></div>
    </div>

    <div v-else-if="kind === 'branch'" class="scene branches">
      <div class="trunk" />
      <div class="fork" />
      <i class="node node-a" /><i class="node node-b" /><i class="node node-c" />
      <div class="branch-label main-label"><SiteIcon name="branch" />main</div>
      <div class="branch-label topic-label"><SiteIcon name="branch" />feature</div>
    </div>

    <div v-else-if="kind === 'terminal'" class="scene terminal-scene">
      <div class="terminal-window">
        <div class="terminal-dots"><i /><i /><i /></div>
        <code><b>❯</b> git status</code>
        <div class="terminal-output"><span /> <span /></div>
      </div>
      <span class="return-key keycap">↵</span>
    </div>

    <div v-else-if="kind === 'pipeline'" class="scene pipeline">
      <div v-for="stage in stages" :key="stage.icon" class="stage">
        <SiteIcon :name="stage.icon" />
        <span>{{ stage.label }}</span>
      </div>
    </div>

    <div v-else-if="kind === 'server'" class="scene deploy-scene">
      <div class="server-stack">
        <div v-for="row in 2" :key="row" class="rack">
          <i class="rack-grille" /><i class="rack-port" /><i class="rack-light" />
        </div>
      </div>
      <div class="upload-chip"><SiteIcon name="arrow" /></div>
    </div>
  </div>
</template>

<style scoped>
.feature-art {
  container-type: inline-size;
  position: relative;
  flex: 1 0 180px;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
}
.scene {
  position: absolute;
  inset: 0;
  transform-origin: 50% 95%;
}
.editor-crop {
  position: absolute;
  width: 75%;
  height: 140%;
  top: 19%;
  right: -3%;
  overflow: hidden;
  border: 5px solid #344151;
  border-radius: 14px;
  background: #202121;
  box-shadow: -4px 11px 24px #22395630;
  transform: rotate(-5deg);
}
.editor-crop img {
  width: 185%;
  height: auto;
  max-width: none;
  margin-left: -63%;
}
.shortcut {
  position: absolute;
  top: 56%;
  left: 7%;
  display: flex;
  gap: 5px;
  transform: rotate(-9deg);
}
.keycap {
  display: grid;
  width: clamp(42px, 11cqw, 68px);
  aspect-ratio: 1;
  place-items: center;
  border: 2px solid #fff;
  border-radius: 18%;
  background: linear-gradient(142deg, white, #e9f1fc);
  color: #2e4256;
  box-shadow:
    0 5px 0 #9eaec4,
    0 9px 12px #18314932;
  font:
    500 clamp(24px, 5.6cqw, 34px) / 1 system-ui,
    sans-serif;
}
.folders {
  width: min(88%, 355px);
  height: 100%;
  inset: auto auto 0 50%;
  translate: -50%;
}
.folder {
  position: absolute;
  width: 53%;
  height: 52%;
  min-height: 79px;
  border-radius: 8% / 13%;
  background: var(--folder-fill);
  box-shadow:
    inset 0 2px 2px #ffffff50,
    inset 0 -3px 2px #073d333d,
    0 10px 20px #24544424;
}
.folder::before {
  content: '';
  position: absolute;
  top: -10%;
  left: 0;
  width: 44%;
  height: 22%;
  z-index: -1;
  border-radius: 10px 13px 0 0;
  background: var(--folder-lip);
}
.folder-back {
  --folder-fill: linear-gradient(140deg, #4b96b9, #367caa 85%);
  --folder-lip: #52a5c7;
  left: 13%;
  bottom: 23%;
  transform: rotate(-13deg);
}
.folder-front {
  --folder-fill: linear-gradient(140deg, #93ead0, #44b99e 76%);
  --folder-lip: #9de3cd;
  left: 38%;
  bottom: 13%;
  transform: rotate(9deg);
}
.folder-dot,
.folder-line {
  position: absolute;
  bottom: 18%;
  height: 4%;
  background: #187d6a;
  border-radius: 4px;
}
.folder-dot {
  left: 11%;
  width: 4%;
}
.folder-line {
  left: 18%;
  width: 15%;
}
.branches {
  width: min(87%, 355px);
  left: 50%;
  translate: -50%;
  color: #6851c6;
}
.trunk,
.fork {
  position: absolute;
  bottom: 22%;
  left: 12%;
  width: 75%;
  border-bottom: 8px solid #a697ed;
}
.fork {
  left: 28%;
  bottom: 24%;
  width: 35%;
  height: 39%;
  border: 0;
  border-left: 8px solid #a697ed;
  border-top: 8px solid #a697ed;
  border-radius: 33px 0 0 0;
  transform: skewX(-21deg);
}
.node {
  position: absolute;
  bottom: calc(22% - 5px);
  width: 19px;
  aspect-ratio: 1;
  border: 4px solid #7965cb;
  border-radius: 50%;
  background: #faf9ff;
}
.node-a {
  left: 9%;
}
.node-b {
  left: 26%;
}
.node-c {
  right: 12%;
}
.branch-label {
  display: flex;
  align-items: center;
  gap: 8px;
  position: absolute;
  padding: 10px 14px;
  border: 1px solid #ded7fb;
  border-radius: 13px;
  background: #fff;
  box-shadow:
    0 4px 0 #d2c9f4,
    0 9px 17px #46366f1a;
  font:
    600 clamp(15px, 3.9cqw, 21px) / 1.2 ui-monospace,
    monospace;
}
.branch-label svg {
  width: 19px;
  height: 19px;
}
.main-label {
  left: 49%;
  bottom: 13%;
  transform: rotate(4deg);
}
.topic-label {
  left: 46%;
  top: 16%;
  color: #fff;
  background: #7c68d0;
  border-color: #8d7ad9;
  box-shadow:
    0 4px 0 #6551b4,
    0 9px 17px #46366f24;
  transform: rotate(-5deg);
}
.terminal-window {
  position: absolute;
  top: 17%;
  left: 13%;
  width: 69%;
  height: 88%;
  padding: 14px 19px;
  color: #fff6dd;
  border: 3px solid #41494d;
  border-radius: 13px;
  background: linear-gradient(125deg, #28353b, #18242b);
  box-shadow: 0 12px 24px #785b2a35;
  transform: rotate(-4deg);
}
.terminal-dots {
  display: flex;
  gap: 4px;
  margin-bottom: 15px;
}
.terminal-dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #87908c;
}
.terminal-window code {
  white-space: nowrap;
  font:
    500 clamp(17px, 4.6cqw, 29px) / 1 ui-monospace,
    monospace;
}
.terminal-window b {
  color: #a7e1a6;
}
.terminal-output span {
  display: block;
  margin: 11px 0 0 6px;
  width: 49%;
  height: 4px;
  border-radius: 3px;
  background: #728176;
}
.terminal-output span + span {
  width: 31%;
  opacity: 0.72;
}
.return-key {
  position: absolute;
  right: 9%;
  bottom: 13%;
  width: clamp(59px, 16cqw, 102px);
  aspect-ratio: 1.38;
  border-color: #fffced;
  background: linear-gradient(135deg, #fff9db, #fedf85);
  color: #665123;
  box-shadow:
    0 5px 0 #cbad5b,
    0 8px 14px #5b492c35;
  transform: rotate(8deg);
}
.pipeline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(11px, 4cqw, 30px);
  width: 95%;
  margin: 0 auto;
}
.stage {
  position: relative;
  width: clamp(64px, 18cqw, 105px);
  aspect-ratio: 1.12;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 5px;
  border: 1px solid #fff9f4;
  border-radius: 20%;
  background: linear-gradient(145deg, #fff, #fff1e6);
  color: #744d3a;
  box-shadow:
    0 4px 0 #ddb79e,
    0 9px 16px #84491c1c;
  font:
    550 clamp(12px, 2.7cqw, 16px) / 1.15 ui-monospace,
    monospace;
}
.stage svg {
  width: clamp(24px, 6cqw, 34px);
  height: auto;
}
.stage + .stage::before {
  content: '';
  position: absolute;
  left: calc(-1 * clamp(11px, 4cqw, 30px) - 1px);
  top: 50%;
  width: clamp(11px, 4cqw, 30px);
  height: 3px;
  background: #d89977;
}
.stage:nth-child(2) {
  color: #fff;
  background: #b95135;
  border-color: #c96548;
  box-shadow:
    0 4px 0 #9b4129,
    0 9px 16px #84491c24;
}
.deploy-scene {
  width: min(85%, 310px);
  left: 50%;
  translate: -50%;
}
.server-stack {
  position: absolute;
  bottom: 12%;
  left: 6%;
  width: 78%;
  transform: rotate(-7deg);
}
.rack {
  height: clamp(35px, 10cqw, 53px);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12%;
  border: 2px solid #b5cfce;
  border-radius: 12px;
  background: linear-gradient(155deg, #f8ffff, #c6d8d7 85%);
  box-shadow:
    0 4px 0 #94aeaf,
    0 9px 15px #2f5c5c29;
}
.rack + .rack {
  margin-top: 8px;
}
.rack-grille {
  width: 34%;
  height: 10px;
  background: repeating-linear-gradient(90deg, #738d90 0 2px, transparent 2px 5px);
}
.rack-port {
  width: 13%;
  height: 9px;
  margin-left: auto;
  border: 2px solid #a7b9b8;
  border-radius: 3px;
  background: #688184;
}
.rack-light {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #168f72;
}
.upload-chip {
  display: grid;
  position: absolute;
  place-items: center;
  top: 12%;
  right: 6%;
  width: clamp(44px, 13cqw, 65px);
  aspect-ratio: 1;
  border: 1px solid #5db8ae;
  border-radius: 26%;
  color: #fff;
  background: linear-gradient(144deg, #53b9a8, #23887e);
  box-shadow:
    0 4px 0 #2b7f77,
    0 8px 14px #346b6533;
  transform: rotate(8deg);
}
.upload-chip svg {
  width: 59%;
  height: auto;
  transform: rotate(-45deg);
}
@media (prefers-reduced-motion: no-preference) {
  .scene {
    transition: transform 620ms cubic-bezier(0.2, 0.75, 0.3, 1);
  }
  .feature[data-reveal-state='pending'] .scene {
    transform: translateY(15px) scale(0.97);
  }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .feature:hover .scene {
    transform: translateY(-5px) scale(1.015);
  }
}
</style>
