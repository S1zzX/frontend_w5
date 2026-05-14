/**
 * DsnScene — Three.js DSN orbital map.
 *
 * Coordinate mapping (heliocentric ecliptic J2000 → Three.js):
 *   Horizons X → Three.js X
 *   Horizons Y → Three.js Z   (ecliptic Y is "forward" in the plane)
 *   Horizons Z → Three.js Y   (ecliptic Z is "up" out of plane)
 *
 * Scale: 1 AU = AU_SCALE scene units.
 *
 * Real radii ratios (Sun=1):
 *   Sun   : 696,000 km  → ratio 1.0
 *   Earth :   6,371 km  → ratio 0.00915
 *   Moon  :   1,737 km  → ratio 0.00250
 *
 * We apply a visual scale so bodies are visible but proportional to each other.
 * Sun visual radius = SUN_R. Earth = SUN_R * 0.00915, Moon = SUN_R * 0.00250.
 * A minimum floor (MIN_R) prevents tiny bodies from disappearing.
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const AU_SCALE    = 200   // scene units per AU
const LOCAL_BOOST = 400   // Earth-relative bodies boosted so Moon is visible

// Real radii in AU
const SUN_R_AU   = 0.004652
const EARTH_R_AU = 0.0000426
const MOON_R_AU  = 0.0000116
const ORION_R_AU = 0.000002

// Solar-scale boost: Sun = 8 scene units
const SOLAR_BOOST = 8 / (SUN_R_AU * AU_SCALE)  // ≈ 8.6

// Sun and Earth use solar scale — Earth is a small dot at 1 AU, correct
const SUN_R   = SUN_R_AU   * AU_SCALE * SOLAR_BOOST   // ~8.0
const EARTH_R = EARTH_R_AU * AU_SCALE * SOLAR_BOOST   // ~0.073 — tiny dot at solar scale

// Moon and Orion use LOCAL_BOOST so they're visible when focused on Earth
// Their radii are proportional to Earth's real radius
const MOON_R  = MOON_R_AU  * AU_SCALE * LOCAL_BOOST * SOLAR_BOOST  // ~8
const ORION_R = Math.max(0.5, ORION_R_AU * AU_SCALE * LOCAL_BOOST * SOLAR_BOOST)

const BODY_CFG = {
  sun:   { r: SUN_R,   color: 0xFFD700, emissive: 0xFFAA00, emissiveIntensity: 1.0 },
  earth: { r: EARTH_R, color: 0x2255CC, emissive: 0x112244, emissiveIntensity: 0.3 },
  moon:  { r: MOON_R,  color: 0xBBBBBB, emissive: 0x222222, emissiveIntensity: 0.1 },
  orion: { r: ORION_R, color: 0xFF4400, emissive: 0x441100, emissiveIntensity: 0.5 },
}

const ORBIT_COLORS = {
  earth: 0x2244AA,
  moon:  0x556677,
  orion: 0x884422,
}

const STATION_R = EARTH_R * 0.5   // visible dot on the tiny Earth sphere

// Smooth camera focus animation duration (ms)
const FOCUS_DURATION = 1200

function toScene(x, y, z, boost = 1) {
  const s = AU_SCALE * boost
  return new THREE.Vector3(x * s, z * s, y * s)
}

// Convert Earth-relative AU offset to scene units using LOCAL_BOOST
function toSceneLocal(dx, dy, dz) {
  return toScene(dx, dy, dz, LOCAL_BOOST)
}

export class DsnScene {
  constructor(canvas) {
    this._canvas      = canvas
    this._meshes      = {}
    this._orbitLines  = {}   // body → Line
    this._stations    = []
    this._positions   = {}   // last known AU positions per body
    this._focusAnim   = null // { start, end, t, duration, targetPos, targetLook }
    this._init()
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  _init() {
    const w = this._canvas.clientWidth  || 800
    const h = this._canvas.clientHeight || 600

    this.renderer = new THREE.WebGLRenderer({ canvas: this._canvas, antialias: true })
    this.renderer.setSize(w, h)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.shadowMap.enabled = false

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x020408)

    this._addStars()

    this.camera = new THREE.PerspectiveCamera(50, w / h, 0.001, 8000)
    this.camera.position.set(0, AU_SCALE * 0.7, AU_SCALE * 1.2)

    this.controls = new OrbitControls(this.camera, this._canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.07
    this.controls.minDistance   = 0.01   // allow zooming into Earth/Moon
    this.controls.maxDistance   = 2000

    // Lighting
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.25))
    const sunLight = new THREE.PointLight(0xFFEECC, 4, 3000)
    sunLight.position.set(0, 0, 0)
    this.scene.add(sunLight)

    // Body meshes
    for (const [name, cfg] of Object.entries(BODY_CFG)) {
      const geo  = new THREE.SphereGeometry(cfg.r, 48, 48)
      const mat  = new THREE.MeshStandardMaterial({
        color:             cfg.color,
        emissive:          cfg.emissive,
        emissiveIntensity: cfg.emissiveIntensity,
        roughness: 0.75,
        metalness: 0.05,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.name  = name
      this.scene.add(mesh)
      this._meshes[name] = mesh
    }

    this._addSunGlow()
    this._addEclipticGrid()

    this._ro = new ResizeObserver(() => this._onResize())
    this._ro.observe(this._canvas.parentElement || this._canvas)

    this._animate()
  }

  // ── Stars ─────────────────────────────────────────────────────────────────

  _addStars() {
    const count = 4000
    const pos   = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 6000
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.scene.add(new THREE.Points(geo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, sizeAttenuation: true })))
  }

  // ── Sun glow ──────────────────────────────────────────────────────────────

  _addSunGlow() {
    const size = 256
    const c    = document.createElement('canvas')
    c.width = c.height = size
    const ctx  = c.getContext('2d')
    const grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2)
    grad.addColorStop(0,   'rgba(255,230,120,1)')
    grad.addColorStop(0.25,'rgba(255,180,60,0.7)')
    grad.addColorStop(1,   'rgba(255,120,0,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c),
      color: 0xFFEE88, transparent: true, opacity: 0.55, depthWrite: false,
    }))
    sprite.scale.set(SUN_R * 7, SUN_R * 7, 1)
    this.scene.add(sprite)
  }

  // ── Ecliptic grid ─────────────────────────────────────────────────────────

  _addEclipticGrid() {
    const grid = new THREE.GridHelper(AU_SCALE * 4, 40, 0x0d1f33, 0x071020)
    grid.rotation.x = Math.PI / 2
    this.scene.add(grid)
  }

  // ── Orbital ellipse from position + velocity (vis-viva) ───────────────────

  /**
   * Compute an approximate ellipse from a single state vector.
   * Uses the specific orbital energy and angular momentum to derive
   * semi-major axis and eccentricity, then draws the ellipse in the
   * ecliptic plane (ignoring inclination for visual clarity).
   *
   * @param {object} data  - { x, y, z, vx, vy, vz } in AU / AU·day⁻¹
   * @param {string} body  - body name key
   * @param {object} center - { x, y, z } AU position of the focus (parent body)
   */
  _drawOrbit(data, body, center = { x: 0, y: 0, z: 0 }, boost = 1) {
    // Remove old line
    if (this._orbitLines[body]) {
      this.scene.remove(this._orbitLines[body])
      this._orbitLines[body].geometry.dispose()
      this._orbitLines[body].material.dispose()
      delete this._orbitLines[body]
    }

    // Relative position and velocity
    const rx = data.x - center.x
    const ry = data.y - center.y
    const rz = data.z - center.z
    const r  = Math.sqrt(rx*rx + ry*ry + rz*rz)  // AU

    const vx = data.vx, vy = data.vy, vz = data.vz
    const v2 = vx*vx + vy*vy + vz*vz  // (AU/day)²

    // GM in AU³/day² — Sun=0.000295912, Earth-Moon system≈3.986e-14 (tiny)
    const GM = body === 'moon' ? 1.093e-11 : 0.000295912

    // Specific orbital energy ε = v²/2 - GM/r
    const energy = v2 / 2 - GM / r
    if (energy >= 0) return  // hyperbolic / escape — skip

    // Semi-major axis a = -GM / (2ε)
    const a = -GM / (2 * energy)

    // Angular momentum vector h = r × v
    const hx = ry*vz - rz*vy
    const hy = rz*vx - rx*vz
    const hz = rx*vy - ry*vx
    const h  = Math.sqrt(hx*hx + hy*hy + hz*hz)

    // Eccentricity e = sqrt(1 - h²/(GM·a))
    const ecc = Math.sqrt(Math.max(0, 1 - (h*h) / (GM * a)))

    // Semi-minor axis b
    const b = a * Math.sqrt(Math.max(0, 1 - ecc*ecc))

    // Periapsis direction (unit vector of eccentricity vector)
    // e_vec = (v × h)/GM - r_hat
    const evx = (vy*hz - vz*hy)/GM - rx/r
    const evy = (vz*hx - vx*hz)/GM - ry/r
    const evz = (vx*hy - vy*hx)/GM - rz/r
    const emag = Math.sqrt(evx*evx + evy*evy + evz*evz) || 1
    const ex = evx/emag, ey = evy/emag

    // Build ellipse points in the ecliptic plane (XY), then transform to scene
    const SEGMENTS = 128
    const points   = []
    const cx_au    = center.x - ecc * a * ex   // ellipse centre offset from focus
    const cy_au    = center.y - ecc * a * ey

    for (let i = 0; i <= SEGMENTS; i++) {
      const angle = (i / SEGMENTS) * Math.PI * 2
      const lx = a * Math.cos(angle)
      const ly = b * Math.sin(angle)
      const px = lx * ex - ly * ey + cx_au
      const py = lx * ey + ly * ex + cy_au
      points.push(toScene(px, py, 0, boost))
    }

    const geo  = new THREE.BufferGeometry().setFromPoints(points)
    const mat  = new THREE.LineBasicMaterial({
      color:       ORBIT_COLORS[body] ?? 0x334455,
      transparent: true,
      opacity:     body === 'moon' ? 0.5 : 0.35,
    })
    const line = new THREE.Line(geo, mat)
    this.scene.add(line)
    this._orbitLines[body] = line
  }

  // ── Public: update body positions ─────────────────────────────────────────

  updateBodies(ephemeris) {
    if (!ephemeris) return
    this._positions = ephemeris

    // Sun always at origin
    if (this._meshes.sun) this._meshes.sun.position.set(0, 0, 0)

    // Earth at solar scale
    const earth = ephemeris.earth
    if (earth && !earth.error && this._meshes.earth) {
      this._meshes.earth.position.copy(toScene(earth.x, earth.y, earth.z))
    }

    const earthPos = this._meshes.earth?.position ?? new THREE.Vector3()

    // Moon: position = Earth + (Moon - Earth) × LOCAL_BOOST
    const moon = ephemeris.moon
    if (moon && !moon.error && earth && !earth.error && this._meshes.moon) {
      const rel = toSceneLocal(
        moon.x - earth.x,
        moon.y - earth.y,
        moon.z - earth.z,
      )
      this._meshes.moon.position.copy(earthPos).add(rel)
    }

    // Orion: same local boost relative to Earth
    const orion = ephemeris.orion
    if (orion && !orion.error && earth && !earth.error && this._meshes.orion) {
      const rel = toSceneLocal(
        orion.x - earth.x,
        orion.y - earth.y,
        orion.z - earth.z,
      )
      this._meshes.orion.position.copy(earthPos).add(rel)
    }

    // Draw Earth orbit around Sun
    if (earth && !earth.error) {
      this._drawOrbit(earth, 'earth', { x: 0, y: 0, z: 0 }, 1)
    }

    // Draw Moon orbit around Earth (local scale)
    if (moon && earth && !moon.error && !earth.error) {
      const moonRel = {
        x:  moon.x  - earth.x,  y:  moon.y  - earth.y,  z:  moon.z  - earth.z,
        vx: moon.vx - earth.vx, vy: moon.vy - earth.vy, vz: moon.vz - earth.vz,
      }
      this._drawOrbit(moonRel, 'moon', { x: 0, y: 0, z: 0 }, LOCAL_BOOST)
      if (this._orbitLines.moon) {
        this._orbitLines.moon.position.copy(earthPos)
      }
    }

    // Draw Orion orbit around Earth (local scale)
    if (orion && earth && !orion.error && !earth.error) {
      const orionRel = {
        x:  orion.x  - earth.x,  y:  orion.y  - earth.y,  z:  orion.z  - earth.z,
        vx: orion.vx - earth.vx, vy: orion.vy - earth.vy, vz: orion.vz - earth.vz,
      }
      this._drawOrbit(orionRel, 'orion', { x: 0, y: 0, z: 0 }, LOCAL_BOOST)
      if (this._orbitLines.orion) {
        this._orbitLines.orion.position.copy(earthPos)
      }
    }
  }

  // ── Public: station dots ──────────────────────────────────────────────────

  updateStations(stations) {
    this._stations.forEach(m => { m.parent?.remove(m) })
    this._stations = []

    const earth = this._meshes.earth
    if (!earth || !stations?.length) return

    const R      = EARTH_R
    const dotGeo = new THREE.SphereGeometry(STATION_R, 8, 8)

    stations.forEach(st => {
      const phi   = (90 - st.lat) * (Math.PI / 180)
      const theta = (st.lon + 180) * (Math.PI / 180)
      const dot   = new THREE.Mesh(dotGeo,
        new THREE.MeshBasicMaterial({ color: 0x00FF88 }))
      dot.position.set(
        R * Math.sin(phi) * Math.cos(theta),
        R * Math.cos(phi),
        R * Math.sin(phi) * Math.sin(theta),
      )
      dot.userData = st
      earth.add(dot)
      this._stations.push(dot)
    })
  }

  updateActiveDishes(dishes) {
    const activeIds = new Set(
      dishes.flatMap(d => d.targets.map(t => t.name?.toUpperCase()))
    )
    this._stations.forEach(dot => {
      dot.material.color.set(
        activeIds.has(dot.userData.id?.toUpperCase()) ? 0xFF4400 : 0x00FF88
      )
    })
  }

  // ── Public: focus camera on a body ────────────────────────────────────────

  /**
   * Smoothly animate the camera to focus on a named body.
   * @param {'sun'|'earth'|'moon'|'orion'} bodyName
   */
  focusOn(bodyName) {
    const mesh = this._meshes[bodyName]
    if (!mesh) return
    const target = mesh.position.clone()
    const r = BODY_CFG[bodyName]?.r ?? 1
    // Sun: pull back far; Earth: medium; Moon/Orion: close (they're boosted)
    const dist = {
      sun:   SUN_R * 12,
      earth: AU_SCALE * 0.05,   // ~10 units — Earth is tiny, zoom in tight
      moon:  MOON_R * 15,
      orion: ORION_R * 20,
    }[bodyName] ?? r * 15
    const offset = new THREE.Vector3(dist * 0.6, dist * 0.4, dist * 0.8)
    this._focusAnim = {
      camStart:  this.camera.position.clone(),
      camEnd:    target.clone().add(offset),
      lookStart: this.controls.target.clone(),
      lookEnd:   target,
      startTime: performance.now(),
      duration:  FOCUS_DURATION,
    }
  }

  // ── Raycasting ────────────────────────────────────────────────────────────

  pick(ndcX, ndcY) {
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera)
    const hits = ray.intersectObjects(
      [...Object.values(this._meshes), ...this._stations], true
    )
    return hits.length ? hits[0].object : null
  }

  // ── Internal ──────────────────────────────────────────────────────────────

  _onResize() {
    const el = this._canvas.parentElement
    if (!el) return
    const w = el.clientWidth, h = el.clientHeight
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  _animate() {
    this._animId = requestAnimationFrame(() => this._animate())

    // Slow rotation
    if (this._meshes.earth) this._meshes.earth.rotation.y += 0.0008
    if (this._meshes.moon)  this._meshes.moon.rotation.y  += 0.0003

    // Focus animation
    if (this._focusAnim) {
      const fa  = this._focusAnim
      const now = performance.now()
      fa.t = Math.min(1, (now - fa.startTime) / fa.duration)
      // Ease in-out cubic
      const ease = fa.t < 0.5
        ? 4 * fa.t * fa.t * fa.t
        : 1 - Math.pow(-2 * fa.t + 2, 3) / 2

      this.camera.position.lerpVectors(fa.camStart, fa.camEnd, ease)
      this.controls.target.lerpVectors(fa.lookStart, fa.lookEnd, ease)

      if (fa.t >= 1) this._focusAnim = null
    }

    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this._animId)
    this._ro?.disconnect()
    Object.values(this._orbitLines).forEach(l => {
      l.geometry.dispose(); l.material.dispose()
    })
    this.controls.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}
