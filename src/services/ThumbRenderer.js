/**
 * ThumbRenderer — singleton shared WebGL renderer for part card thumbnails.
 *
 * Instead of one WebGLRenderer per card (which blows the browser's ~8-16 context limit),
 * a single offscreen renderer draws each registered part into its own 2D canvas via drawImage.
 * This uses exactly ONE WebGL context regardless of how many cards are on screen.
 */

import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const SIZE = 80 // thumbnail px

class ThumbRenderer {
  constructor() {
    // Offscreen canvas owns the single WebGL context
    this._canvas = document.createElement('canvas')
    this._canvas.width = SIZE
    this._canvas.height = SIZE

    this._renderer = new THREE.WebGLRenderer({
      canvas: this._canvas,
      antialias: true,
      alpha: true,
    })
    this._renderer.setSize(SIZE, SIZE)
    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this._renderer.outputColorSpace = THREE.SRGBColorSpace

    this._camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000)
    this._camera.position.set(0, 1, 3)

    // Registry: partId -> { scene, pivot, ctx2d, angle }
    this._entries = new Map()
    this._animId = null
    this._loader = new GLTFLoader()
  }

  /**
   * Register a card thumbnail.
   * @param {string|number} partId  - unique part id
   * @param {string}        url     - gltf_url
   * @param {HTMLCanvasElement} canvas2d - the card's visible <canvas>
   */
  register(partId, url, canvas2d) {
    if (this._entries.has(partId)) return

    const ctx = canvas2d.getContext('2d')
    if (!ctx) return

    const scene = new THREE.Scene()
    scene.add(new THREE.AmbientLight(0xffffff, 1.8))
    const dir = new THREE.DirectionalLight(0xffffff, 2)
    dir.position.set(5, 10, 7)
    scene.add(dir)

    const pivot = new THREE.Group()
    scene.add(pivot)

    const entry = { scene, pivot, ctx, angle: 0, ready: false }
    this._entries.set(partId, entry)

    this._loader.load(url, (gltf) => {
      const box = new THREE.Box3().setFromObject(gltf.scene)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const scale = 2 / Math.max(size.x, size.y, size.z)
      gltf.scene.scale.setScalar(scale)
      gltf.scene.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
      pivot.add(gltf.scene)
      entry.ready = true
    })

    this._ensureLoop()
  }

  /** Unregister a card (called on beforeUnmount) */
  unregister(partId) {
    const entry = this._entries.get(partId)
    if (!entry) return

    // Dispose geometries/materials
    entry.pivot.traverse((child) => {
      if (child.isMesh) {
        child.geometry?.dispose()
        const mats = Array.isArray(child.material) ? child.material : [child.material]
        mats.forEach((m) => m?.dispose())
      }
    })

    this._entries.delete(partId)

    if (this._entries.size === 0) {
      cancelAnimationFrame(this._animId)
      this._animId = null
    }
  }

  _ensureLoop() {
    if (this._animId) return
    const loop = () => {
      this._animId = requestAnimationFrame(loop)
      this._tick()
    }
    loop()
  }

  _tick() {
    for (const entry of this._entries.values()) {
      if (!entry.ready) continue

      entry.angle += 0.012
      entry.pivot.rotation.y = entry.angle

      this._renderer.render(entry.scene, this._camera)

      // Stamp the offscreen render onto the card's 2D canvas
      entry.ctx.clearRect(0, 0, SIZE, SIZE)
      entry.ctx.drawImage(this._canvas, 0, 0)
    }
  }

  /** Call when the app is torn down */
  dispose() {
    cancelAnimationFrame(this._animId)
    this._animId = null
    this._entries.clear()
    this._renderer.dispose()
    this._renderer.forceContextLoss()
  }
}

// Export a single shared instance
export const thumbRenderer = new ThumbRenderer()
