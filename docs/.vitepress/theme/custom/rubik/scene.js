import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three'

const spacing = 1.04
const quarterTurn = Math.PI / 2
const axes = ['x', 'y', 'z']
const spinAxis = new Vector3(1, 1, 0).normalize()

// PlaneGeometry starts facing +z. Each turn is clockwise from outside the cube.
const faces = {
  R: { axis: 'x', layer: 1, rotation: [0, quarterTurn, 0], color: '#2563eb' },
  L: { axis: 'x', layer: -1, rotation: [0, -quarterTurn, 0], color: '#16a34a' },
  U: { axis: 'y', layer: 1, rotation: [-quarterTurn, 0, 0], color: '#ffffff' },
  D: { axis: 'y', layer: -1, rotation: [quarterTurn, 0, 0], color: '#eab308' },
  F: { axis: 'z', layer: 1, rotation: [0, 0, 0], color: '#ef4444' },
  B: { axis: 'z', layer: -1, rotation: [0, Math.PI, 0], color: '#f97316' },
}
const scramble = ['R', 'U', "R'", 'F', 'D', "F'", 'L', "U'", "L'", 'B', "D'", "B'"]
const solve = [...scramble].reverse().map(move => move.endsWith("'") ? move[0] : move + "'")
const sequence = [...scramble, ...solve]
const stepDuration = 600
const turnDuration = 600

function createGlassMaterial(color, inner = false) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const context = tile.getContext('2d')
  context.beginPath()
  if (context.roundRect) context.roundRect(1, 1, 126, 126, 11)
  else context.rect(1, 1, 126, 126)
  context.fillStyle = color
  context.globalAlpha = inner ? 0.055 : 0.19
  context.fill()
  context.globalAlpha = 1
  context.lineWidth = 2
  context.strokeStyle = inner ? 'rgba(183, 203, 206, 0.2)' : 'rgba(246, 255, 255, 0.7)'
  context.stroke()

  const map = new CanvasTexture(tile)
  map.colorSpace = SRGBColorSpace
  return new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

function createCubies(cube, geometry, faceMaterials, innerMaterial) {
  const cubies = []
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue
        const cubie = new Group()
        cubie.position.set(x * spacing, y * spacing, z * spacing)
        for (const face of Object.values(faces)) {
          const material = cubie.position[face.axis] === face.layer * spacing
            ? faceMaterials.get(face)
            : innerMaterial
          // Separate meshes let Three.js sort transparent panels by face center.
          const panel = new Mesh(geometry, material)
          panel.position[face.axis] = 0.5 * face.layer
          panel.rotation.set(...face.rotation)
          cubie.add(panel)
        }
        cube.add(cubie)
        cubies.push(cubie)
      }
    }
  }
  return cubies
}

export function createRubikScene(canvas, setReady) {
  const scene = new Scene()
  const camera = new PerspectiveCamera(35, 1, 0.1, 30)
  camera.position.z = 9.6

  const cube = new Group()
  cube.rotation.set(0.57, -0.66, 0)
  scene.add(cube)

  const geometry = new PlaneGeometry()
  const faceMaterials = new Map(Object.values(faces).map(face => [face, createGlassMaterial(face.color)]))
  const innerMaterial = createGlassMaterial('#87999d', true)
  const cubies = createCubies(cube, geometry, faceMaterials, innerMaterial)
  const pivot = new Group()
  cube.add(pivot)

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let step = 0
  let remaining = 0
  let turn
  let hasCompletedFirstTurn = false
  let previousTime
  let frame
  let hasSize = false
  let contextLost = false

  function startTurn(move) {
    const { axis, layer } = faces[move[0]]
    const selected = cubies.filter(cubie => cubie.position[axis] === layer * spacing)
    pivot.rotation.set(0, 0, 0)
    selected.forEach(cubie => pivot.add(cubie))
    return { axis, selected, angle: quarterTurn * layer * (move.endsWith("'") ? 1 : -1), elapsed: 0 }
  }

  function finishTurn() {
    pivot.rotation[turn.axis] = turn.angle
    for (const cubie of turn.selected) {
      cube.attach(cubie)
      // Snap back to the lattice so a long-running loop never misses a layer.
      for (const axis of axes) {
        cubie.position[axis] = Math.round(cubie.position[axis] / spacing) * spacing
      }
    }
    turn = undefined
    hasCompletedFirstTurn = true
  }

  function animate(time) {
    const elapsed = Math.min(time - (previousTime ?? time), 50)
    previousTime = time
    if (hasCompletedFirstTurn) cube.rotateOnAxis(spinAxis, elapsed * 0.00031)
    remaining -= elapsed

    if (turn) {
      turn.elapsed += elapsed
      const progress = Math.min(1, turn.elapsed / turnDuration)
      pivot.rotation[turn.axis] = turn.angle * progress * progress * (3 - 2 * progress)
      if (progress === 1) finishTurn()
    }

    if (!turn && remaining <= 0) {
      turn = startTurn(sequence[step])
      step = (step + 1) % sequence.length
      const pause = step === 0 ? 1500 : step === scramble.length ? 500 : 0
      remaining = stepDuration + pause
    }

    renderer.render(scene, camera)
    frame = requestAnimationFrame(animate)
  }

  function stop() {
    cancelAnimationFrame(frame)
    previousTime = undefined
  }

  function update() {
    stop()
    if (!hasSize || contextLost) return
    renderer.render(scene, camera)
    setReady(true)
    if (!motion.matches) frame = requestAnimationFrame(animate)
  }

  function onContextLost(event) {
    event.preventDefault()
    contextLost = true
    stop()
    setReady(false)
  }

  function onContextRestored() {
    contextLost = false
    update()
  }

  motion.addEventListener('change', update)
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)

  return {
    resize(width, height) {
      hasSize = width > 0 && height > 0
      if (hasSize) {
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.setSize(width, height, false)
      }
      update()
    },
    dispose() {
      stop()
      motion.removeEventListener('change', update)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      for (const material of [...faceMaterials.values(), innerMaterial]) {
        material.map.dispose()
        material.dispose()
      }
      geometry.dispose()
      renderer.dispose()
    },
  }
}
