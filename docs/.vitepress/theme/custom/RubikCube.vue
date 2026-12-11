<template>
  <div class="rubik-cube-wrapper" aria-hidden="true">
    <div ref="stage" class="rubik-stage" :class="{ 'rubik-stage--ready': ready }">
      <canvas ref="canvas" v-show="ready"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { createRubikScene } from './rubik/scene.js'

const stage = ref<HTMLDivElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let observer: ResizeObserver | undefined
let scene: ReturnType<typeof createRubikScene> | undefined
let requested = false
let unmounted = false

async function resize() {
  const element = stage.value
  if (!element) return

  const width = element.clientWidth
  const height = element.clientHeight
  if (scene) {
    scene.resize(width, height)
    return
  }

  // Wait until the stage has a size before initializing WebGL.
  if (!width || !height || requested) return

  requested = true
  try {
    const { createRubikScene } = await import('./rubik/scene.js')
    if (unmounted || !canvas.value) return
    if (!element.clientWidth || !element.clientHeight) {
      requested = false
      return
    }
    scene = createRubikScene(canvas.value, (visible: boolean) => {
      ready.value = visible
    })
    scene.resize(element.clientWidth, element.clientHeight)
  } catch (error) {
    scene?.dispose()
    scene = undefined
    console.warn('Using the static Rubik cube preview:', error)
  }
}

onMounted(() => {
  if (!stage.value) return
  observer = new ResizeObserver(resize)
  observer.observe(stage.value)
})

onBeforeUnmount(() => {
  unmounted = true
  observer?.disconnect()
  scene?.dispose()
})
</script>

<style scoped>
.rubik-cube-wrapper {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.rubik-stage {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(128%, 1200px);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  background: center / contain no-repeat url('./rubik/cube-preview.png');
}

.rubik-stage--ready {
  background-image: none;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
}

@media (max-width: 767px) {
  .rubik-stage {
    width: clamp(120px, 37.5vw, 162px);
    opacity: 0.72;
  }
}
</style>
