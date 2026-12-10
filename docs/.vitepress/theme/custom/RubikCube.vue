<template>
  <div class="rubik-cube-wrapper">
    <div id="rubik-container" class="theme-4">
      <div ref="containerRef" class="rubik-scale-wrapper"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

const containerRef = ref<HTMLElement | null>(null)
let rubik: { destroy(): void } | undefined
let unmounted = false

onMounted(async () => {
  try {
    const { default: Rubik } = await import('./rubik/rubik.js')
    if (unmounted || !containerRef.value) return

    rubik = new Rubik(containerRef.value)
  } catch (error) {
    if (!unmounted) console.error('Failed to load the Rubik cube:', error)
  }
})

onBeforeUnmount(() => {
  unmounted = true
  rubik?.destroy()
})
</script>

<style scoped>
.rubik-cube-wrapper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
  -webkit-perspective: 460px;
  perspective: 460px;
  overflow: visible; /* Safari fix: prevent flattening */
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

#rubik-container {
  position: relative;
  width: 100%;
  height: 100%;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform; /* Safari fix: force GPU acceleration */
  overflow: visible; /* Safari fix: prevent flattening */
}

/* 缩放与透视分层，保留移动端的 3D 效果 */
.rubik-scale-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: auto;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  -webkit-transform: scale(0.85);
  transform: scale(0.85);
  -webkit-transform-origin: center center;
  transform-origin: center center;
}

/* 确保魔方内部的所有元素也保持3D */
.rubik-cube-wrapper :deep(.cube),
.rubik-cube-wrapper :deep(div),
.rubik-cube-wrapper :deep(*) {
  -webkit-transform-style: preserve-3d !important;
  transform-style: preserve-3d !important;
  -webkit-backface-visibility: hidden !important;
  backface-visibility: hidden !important;
  will-change: transform !important; /* Safari fix */
}

/* Tablet responsive */
@media (max-width: 960px) {
  .rubik-cube-wrapper {
    height: 350px;
  }

  .rubik-scale-wrapper {
    -webkit-transform: scale(0.7);
    transform: scale(0.7);
  }
}

/* Mobile responsive - 上下排列显示,使用scale-wrapper隔离3D上下文 */
@media (max-width: 768px) {
  .rubik-cube-wrapper {
    position: relative !important;
    height: 200px;
    margin-top: 20px;
  }

  .rubik-scale-wrapper {
    -webkit-transform: scale(0.35);
    transform: scale(0.35);
  }
}

@media (max-width: 480px) {
  .rubik-cube-wrapper {
    height: 80px;
  }

  .rubik-scale-wrapper {
    -webkit-transform: scale(0.23);
    transform: scale(0.23);
  }
  .theme-4 .face, .theme-5 .face, .theme-6 .face, .theme-7 .face, .theme-8 .face, .theme-9 .face {
    border: 1px solid rgba(255,255,255,1);
  }
}
</style>

<style>

.face {
  border: 2px solid black;
  border-radius: 10px;
}

.face-color-inner { background-color: #333; }

/* --- Themes --- */

/* Theme 1: Standard Solid */
.theme-1 .face-color-red { background-color: red; }
.theme-1 .face-color-blue { background-color: blue; }
.theme-1 .face-color-green { background-color: green; }
.theme-1 .face-color-yellow { background-color: yellow; }
.theme-1 .face-color-white { background-color: white; }
.theme-1 .face-color-orange { background-color: orange; }

/* Theme 2: Tech Solid */
.theme-2 .face-color-red { background-color: #00BFFF; }
.theme-2 .face-color-blue { background-color: #1E90FF; }
.theme-2 .face-color-green { background-color: #00FFFF; }
.theme-2 .face-color-yellow { background-color: #7FFFD4; }
.theme-2 .face-color-white { background-color: #4682B4; }
.theme-2 .face-color-orange { background-color: #5F9EA0; }

/* Theme 3: Glossy Tech Solid */
.theme-3 .face-color-red { background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.5), transparent 40%), linear-gradient(to bottom right, #00BFFF, #008FFF); }
.theme-3 .face-color-blue { background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.5), transparent 40%), linear-gradient(to bottom right, #1E90FF, #1070CF); }
.theme-3 .face-color-green { background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.5), transparent 40%), linear-gradient(to bottom right, #00FFFF, #00CFCF); }
.theme-3 .face-color-yellow { background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.5), transparent 40%), linear-gradient(to bottom right, #7FFFD4, #6FDFB4); }
.theme-3 .face-color-white { background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.5), transparent 40%), linear-gradient(to bottom right, #4682B4, #3672A4); }
.theme-3 .face-color-orange { background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.5), transparent 40%), linear-gradient(to bottom right, #5F9EA0, #4F8E90); }

/* Glass Theme Base Styles */
.theme-4 .face, .theme-5 .face, .theme-6 .face, .theme-7 .face, .theme-8 .face, .theme-9 .face {
  border: 1px solid rgba(255,255,255,0.6);
  background-color: transparent;
}
.theme-4 .face-color-inner, .theme-5 .face-color-inner, .theme-6 .face-color-inner, .theme-7 .face-color-inner, .theme-8 .face-color-inner, .theme-9 .face-color-inner {
  background-color: rgba(128, 128, 128, 0.1);
}

/* Theme 4: Standard - 10% Glass */
.theme-4 .face-color-red { background-color: rgba(255, 0, 0, 0.1); }
.theme-4 .face-color-blue { background-color: rgba(0, 0, 255, 0.1); }
.theme-4 .face-color-green { background-color: rgba(0, 255, 0, 0.1); }
.theme-4 .face-color-yellow { background-color: rgba(255, 255, 0, 0.1); }
.theme-4 .face-color-white { background-color: rgba(255, 255, 255, 0.1); }
.theme-4 .face-color-orange { background-color: rgba(255, 165, 0, 0.1); }

/* Theme 5: Standard - 20% Glass */
.theme-5 .face-color-red { background-color: rgba(255, 0, 0, 0.2); }
.theme-5 .face-color-blue { background-color: rgba(0, 0, 255, 0.2); }
.theme-5 .face-color-green { background-color: rgba(0, 255, 0, 0.2); }
.theme-5 .face-color-yellow { background-color: rgba(255, 255, 0, 0.2); }
.theme-5 .face-color-white { background-color: rgba(255, 255, 255, 0.2); }
.theme-5 .face-color-orange { background-color: rgba(255, 165, 0, 0.2); }

/* Theme 6: Tech - 10% Glass */
.theme-6 .face-color-red { background-color: rgba(0, 191, 255, 0.1); }
.theme-6 .face-color-blue { background-color: rgba(30, 144, 255, 0.1); }
.theme-6 .face-color-green { background-color: rgba(0, 255, 255, 0.1); }
.theme-6 .face-color-yellow { background-color: rgba(127, 255, 212, 0.1); }
.theme-6 .face-color-white { background-color: rgba(70, 130, 180, 0.1); }
.theme-6 .face-color-orange { background-color: rgba(95, 158, 160, 0.1); }

/* Theme 7: Tech - 20% Glass */
.theme-7 .face-color-red { background-color: rgba(0, 191, 255, 0.2); }
.theme-7 .face-color-blue { background-color: rgba(30, 144, 255, 0.2); }
.theme-7 .face-color-green { background-color: rgba(0, 255, 255, 0.2); }
.theme-7 .face-color-yellow { background-color: rgba(127, 255, 212, 0.2); }
.theme-7 .face-color-white { background-color: rgba(70, 130, 180, 0.2); }
.theme-7 .face-color-orange { background-color: rgba(95, 158, 160, 0.2); }

/* Theme 8: Glossy Tech - 10% Glass */
.theme-8 .face-color-red { background-color: rgba(0, 191, 255, 0.1); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-8 .face-color-blue { background-color: rgba(30, 144, 255, 0.1); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-8 .face-color-green { background-color: rgba(0, 255, 255, 0.1); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-8 .face-color-yellow { background-color: rgba(127, 255, 212, 0.1); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-8 .face-color-white { background-color: rgba(70, 130, 180, 0.1); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-8 .face-color-orange { background-color: rgba(95, 158, 160, 0.1); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }

/* Theme 9: Glossy Tech - 20% Glass */
.theme-9 .face-color-red { background-color: rgba(0, 191, 255, 0.2); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-9 .face-color-blue { background-color: rgba(30, 144, 255, 0.2); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-9 .face-color-green { background-color: rgba(0, 255, 255, 0.2); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-9 .face-color-yellow { background-color: rgba(127, 255, 212, 0.2); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-9 .face-color-white { background-color: rgba(70, 130, 180, 0.2); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }
.theme-9 .face-color-orange { background-color: rgba(95, 158, 160, 0.2); background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,0.2), transparent 40%); }


/* Sidebar Styles */
#sidebar {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(255,255,255,0.5);
  padding: 10px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  z-index: 100;
}
#sidebar h3 {
  margin: 10px 0 5px 0;
  text-align: center;
  font-size: 1em;
  font-weight: bold;
}
#sidebar button {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
  border: 1px solid #ccc;
  background: #fff;
  padding: 5px 10px;
  cursor: pointer;
  border-radius: 4px;
  font-family: sans-serif;
}
</style>
