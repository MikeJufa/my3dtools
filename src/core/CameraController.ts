import * as THREE from 'three'

export type ViewMode = '3d' | '2d'
export type PresetView = 'isometric' | 'top' | 'front' | 'right' | 'left' | 'back'

interface SphericalTarget { radius: number; phi: number; theta: number }

export class CameraController {
  readonly perspCamera: THREE.PerspectiveCamera
  readonly orthoCamera: THREE.OrthographicCamera
  private mode: ViewMode = '3d'

  private orbitTarget = new THREE.Vector3(0, 0, 0)
  private spherical = new THREE.Spherical(16, Math.PI / 5, Math.PI / 5)
  private isDragging = false
  private isPanning = false
  // Left-drag orbit (used by SelectTool on empty-space drag)
  isOrbitDragging = false
  private lastMouse = { x: 0, y: 0 }

  // Smooth transition
  private animTarget: SphericalTarget | null = null
  private animProgress = 0
  private animFrom: SphericalTarget | null = null

  private orthoZoom = 10
  private orthoOffset = new THREE.Vector2(0, 0)

  constructor(private canvas: HTMLCanvasElement) {
    const aspect = canvas.clientWidth / canvas.clientHeight
    this.perspCamera = new THREE.PerspectiveCamera(50, aspect, 0.1, 200)
    this.orthoCamera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200)
    this.updatePerspCamera()
    this.updateOrthoCamera()
    this.bindEvents()
  }

  get activeCamera(): THREE.Camera {
    return this.mode === '3d' ? this.perspCamera : this.orthoCamera
  }

  setMode(mode: ViewMode): void {
    this.mode = mode
    if (mode === '2d') {
      this.orthoCamera.position.set(this.orbitTarget.x, 20, this.orbitTarget.z)
      this.orthoCamera.lookAt(this.orbitTarget.x, 0, this.orbitTarget.z)
      this.updateOrthoCamera()
    }
  }

  getMode(): ViewMode { return this.mode }

  setPresetView(preset: PresetView): void {
    const from: SphericalTarget = { radius: this.spherical.radius, phi: this.spherical.phi, theta: this.spherical.theta }
    let to: SphericalTarget
    const r = 16
    switch (preset) {
      case 'isometric': to = { radius: r, phi: Math.PI / 5, theta: Math.PI / 5 }; break
      case 'top':       to = { radius: r, phi: 0.08,        theta: this.spherical.theta }; break
      case 'front':     to = { radius: r, phi: Math.PI / 2 - 0.01, theta: 0 }; break
      case 'back':      to = { radius: r, phi: Math.PI / 2 - 0.01, theta: Math.PI }; break
      case 'right':     to = { radius: r, phi: Math.PI / 2 - 0.01, theta: Math.PI / 2 }; break
      case 'left':      to = { radius: r, phi: Math.PI / 2 - 0.01, theta: -Math.PI / 2 }; break
    }
    this.animFrom = from
    this.animTarget = to
    this.animProgress = 0
    if (this.mode === '2d') this.setMode('3d')
  }

  resetView(): void { this.setPresetView('isometric') }

  // Call once per frame to step animations
  tick(): void {
    if (!this.animTarget || !this.animFrom) return
    this.animProgress = Math.min(1, this.animProgress + 0.08)
    const t = easeInOut(this.animProgress)
    this.spherical.radius = lerp(this.animFrom.radius, this.animTarget.radius, t)
    this.spherical.phi    = lerp(this.animFrom.phi,    this.animTarget.phi,    t)
    this.spherical.theta  = lerpAngle(this.animFrom.theta, this.animTarget.theta, t)
    this.updatePerspCamera()
    if (this.animProgress >= 1) this.animTarget = null
  }

  resize(w: number, h: number): void {
    const aspect = w / h
    this.perspCamera.aspect = aspect
    this.perspCamera.updateProjectionMatrix()
    this.updateOrthoCamera()
  }

  screenToWorld(screenX: number, screenY: number): THREE.Vector3 | null {
    const rect = this.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((screenX - rect.left) / rect.width) * 2 - 1,
      -((screenY - rect.top) / rect.height) * 2 + 1
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(ndc, this.activeCamera)
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const target = new THREE.Vector3()
    return raycaster.ray.intersectPlane(plane, target)
  }

  raycastObjects(screenX: number, screenY: number, objects: THREE.Object3D[]): THREE.Intersection[] {
    const rect = this.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((screenX - rect.left) / rect.width) * 2 - 1,
      -((screenY - rect.top) / rect.height) * 2 + 1
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(ndc, this.activeCamera)
    return raycaster.intersectObjects(objects, false)
  }

  // External orbit drag (called by SelectTool on empty-space drag)
  applyOrbitDelta(dx: number, dy: number): void {
    this.animTarget = null
    this.spherical.theta -= dx * 0.008
    this.spherical.phi = Math.max(0.08, Math.min(Math.PI / 2 - 0.05, this.spherical.phi - dy * 0.008))
    this.updatePerspCamera()
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.onPointerDown.bind(this))
    this.canvas.addEventListener('pointermove', this.onPointerMove.bind(this))
    this.canvas.addEventListener('pointerup', this.onPointerUp.bind(this))
    this.canvas.addEventListener('wheel', this.onWheel.bind(this), { passive: false })
    this.canvas.addEventListener('contextmenu', e => e.preventDefault())
  }

  private onPointerDown(e: PointerEvent): void {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      this.isPanning = true
      this.canvas.setPointerCapture(e.pointerId)
    } else if (e.button === 2 && this.mode === '3d') {
      this.isDragging = true
      this.canvas.setPointerCapture(e.pointerId)
    }
    this.lastMouse = { x: e.clientX, y: e.clientY }
  }

  private onPointerMove(e: PointerEvent): void {
    const dx = e.clientX - this.lastMouse.x
    const dy = e.clientY - this.lastMouse.y
    this.lastMouse = { x: e.clientX, y: e.clientY }

    if (this.isDragging && this.mode === '3d') {
      this.animTarget = null
      this.spherical.theta -= dx * 0.008
      this.spherical.phi = Math.max(0.08, Math.min(Math.PI / 2 - 0.05, this.spherical.phi - dy * 0.008))
      this.updatePerspCamera()
    } else if (this.isPanning) {
      if (this.mode === '3d') {
        const right = new THREE.Vector3()
        const up = new THREE.Vector3()
        this.perspCamera.getWorldDirection(up)
        right.crossVectors(up, this.perspCamera.up).normalize()
        const panUp = new THREE.Vector3().crossVectors(right, up).normalize()
        const scale = this.spherical.radius * 0.001
        this.orbitTarget.addScaledVector(right, -dx * scale)
        this.orbitTarget.addScaledVector(panUp, dy * scale)
        this.updatePerspCamera()
      } else {
        const scale = this.orthoZoom * 0.002
        this.orthoOffset.x -= dx * scale
        this.orthoOffset.y += dy * scale
        this.updateOrthoCamera()
      }
    }
  }

  private onPointerUp(_e: PointerEvent): void {
    this.isDragging = false
    this.isPanning = false
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault()
    this.animTarget = null
    if (this.mode === '3d') {
      this.spherical.radius = Math.max(2, Math.min(50, this.spherical.radius * (1 + e.deltaY * 0.001)))
      this.updatePerspCamera()
    } else {
      this.orthoZoom = Math.max(1, Math.min(40, this.orthoZoom * (1 + e.deltaY * 0.001)))
      this.updateOrthoCamera()
    }
  }

  private updatePerspCamera(): void {
    this.perspCamera.position.setFromSpherical(this.spherical).add(this.orbitTarget)
    this.perspCamera.lookAt(this.orbitTarget)
    this.perspCamera.updateProjectionMatrix()
  }

  private updateOrthoCamera(): void {
    const w = this.canvas.clientWidth || 800
    const h = this.canvas.clientHeight || 600
    const aspect = w / h
    const halfH = this.orthoZoom / 2
    const halfW = halfH * aspect
    this.orthoCamera.left = -halfW + this.orthoOffset.x
    this.orthoCamera.right = halfW + this.orthoOffset.x
    this.orthoCamera.top = halfH + this.orthoOffset.y
    this.orthoCamera.bottom = -halfH + this.orthoOffset.y
    this.orthoCamera.position.set(this.orthoOffset.x, 20, this.orthoOffset.y)
    this.orthoCamera.lookAt(this.orthoOffset.x, 0, this.orthoOffset.y)
    this.orthoCamera.updateProjectionMatrix()
  }
}

function lerp(a: number, b: number, t: number): number { return a + (b - a) * t }

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a
  while (diff >  Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return a + diff * t
}

function easeInOut(t: number): number { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t }
