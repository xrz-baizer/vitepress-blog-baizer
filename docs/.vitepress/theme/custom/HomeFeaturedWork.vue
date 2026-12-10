<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'

const screenshotUrl = withBase('/projects/ultraenglish/face.png')
const screenshotDialog = ref<HTMLDialogElement | null>(null)
</script>

<template>
  <section class="featured-work" aria-labelledby="featured-work-title">
    <div class="work-container">
      <h2 id="featured-work-title" class="section-title">个人作品</h2>
      <article class="work-card">
        <div class="work-info">
          <div class="app-heading">
            <img
              class="app-icon"
              :src="withBase('/projects/ultraenglish/icon.png')"
              width="64"
              height="64"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div>
              <div class="app-title-row">
                <h3 class="app-name">UltraEnglish</h3>
                <a class="app-link" href="https://ultraenglish.xurongze.cn" aria-label="查看官网（UltraEnglish）">
                  查看官网 <span class="app-link-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
              <p class="app-platform">macOS 英语学习应用</p>
            </div>
          </div>
          <p class="app-description">
            英语长句跟不上？选一小段，反复听、反复跟读。支持文字转成音频，<span class="app-feature">单词本拼写练习。</span>
          </p>
        </div>
        <button
          class="screenshot-trigger"
          type="button"
          aria-label="放大 UltraEnglish 跟读界面截图"
          aria-haspopup="dialog"
          @click="screenshotDialog?.showModal()"
        >
          <img :src="screenshotUrl" width="960" height="549" alt="" loading="lazy" decoding="async" />
        </button>
      </article>
    </div>
    <dialog
      ref="screenshotDialog"
      class="screenshot-dialog"
      aria-label="UltraEnglish 跟读界面截图"
      @click.self="screenshotDialog?.close()"
    >
      <button
        class="screenshot-close"
        type="button"
        aria-label="关闭截图"
        autofocus
        @click="screenshotDialog?.close()"
      >
        <span aria-hidden="true">×</span>
      </button>
      <img
        :src="screenshotUrl"
        width="960"
        height="549"
        alt="UltraEnglish 跟读界面，选中的英语短语与对应的音频区间同时高亮"
        loading="lazy"
        decoding="async"
      />
    </dialog>
  </section>
</template>

<style scoped>
.featured-work {
  position: relative;
  padding: 34px 24px 28px;
}

.work-container {
  max-width: 1152px;
  margin: 0 auto;
}

.section-title {
  margin-bottom: 14px;
  color: var(--vp-c-text-title-1, var(--vp-c-text-1));
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
}

.work-card {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding: 18px 30px;
  overflow: hidden;
  border-radius: 16px;
  background: var(--vp-c-bg);
  box-shadow: 0 0 10px rgb(0 0 0 / 7.5%);
}

.work-info {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-self: center;
  gap: 8px;
}

.app-heading {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-icon {
  flex: none;
}

.app-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
}

.app-name {
  color: var(--vp-c-text-title-1, var(--vp-c-text-1));
  font-size: clamp(21px, 2.5vw, 30px);
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.app-platform {
  margin-top: 4px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.5;
}

.app-description {
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.app-feature {
  white-space: nowrap;
}

.app-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 34px;
  padding: 0 10px;
  border-radius: 8px;
  background: #e9f4ee;
  color: #21604e;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}

.app-link-arrow {
  font-size: 0.85em;
}

/* Extend the link across the card, below the screenshot button. */
.app-link::after {
  position: absolute;
  inset: 0;
  content: '';
  cursor: pointer;
}

.app-link:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.screenshot-trigger {
  position: relative;
  z-index: 1;
  place-self: center;
  width: 100%;
  max-width: 240px;
  border: 1px solid rgb(40 70 55 / 14%);
  border-radius: 8px;
  box-shadow: 0 8px 22px rgb(40 70 55 / 14%);
  cursor: zoom-in;
}

.screenshot-trigger img,
.screenshot-dialog img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: inherit;
}

.screenshot-trigger:focus-visible {
  outline: 2px solid #21604e;
  outline-offset: 3px;
}

.screenshot-dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  padding: 56px 16px 16px;
  border: 0;
  background: transparent;
}

.screenshot-dialog[open] {
  display: grid;
  place-items: center;
}

.screenshot-dialog::backdrop {
  background: rgb(10 16 22 / 85%);
}

.screenshot-dialog img {
  max-width: min(1200px, calc((100dvh - 72px) * 960 / 549));
  border-radius: 8px;
}

.screenshot-close {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgb(255 255 255 / 16%);
  color: white;
  font-size: 26px;
  cursor: pointer;
}

.screenshot-close:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}

:global(html:has(.screenshot-dialog[open])) {
  overflow: hidden;
}

@media (max-width: 480px) {
  .app-heading {
    column-gap: 8px;
  }

  .app-icon {
    width: 36px;
    height: 36px;
  }

  .app-name {
    font-size: 18px;
  }

  .app-title-row {
    column-gap: 6px;
  }

  .app-link {
    min-height: 30px;
    padding-inline: 5px;
    font-size: 15px;
  }
}

@media (max-width: 767px) {
  .work-info {
    gap: 10px;
  }

  .app-description {
    font-size: 14px;
  }
}

@media (max-width: 640px) {
  .work-container {
    /* The 94%-wide feature items sit in a row with 8px negative margins. */
    margin-inline: calc(3% + 0.48px);
  }
}

@media (min-width: 640px) {
  .featured-work {
    padding-inline: 48px;
  }
}

@media (min-width: 768px) {
  .work-card {
    grid-template-columns: minmax(0, 1fr) 240px;
    gap: 24px;
    padding: 16px 20px;
  }
}

@media (min-width: 960px) {
  .featured-work {
    padding-inline: 64px;
  }
}
</style>
