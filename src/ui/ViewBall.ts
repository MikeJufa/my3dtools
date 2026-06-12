import * as THREE from 'three'
import type { CameraController, PresetView } from '../core/CameraController'

const SIZE = 130

export class ViewBall {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private miniCamera: THREE.PerspectiveCamera
  private ballGroup: THREE.Group
  readonly canvas: HTMLCanvasElement
  readonly container: HTMLDivElement

  private isDragging = false
  private dragMoved = false
  private lastMouse = { x: 0, y: 0 }

  constructor(parentContainer: HTMLElement, private camera: CameraController) {
    this.container = document.createElement('div')
    this.container.id = 'view-ball'
    parentContainer.appendChild(this.container)

    this.canvas = document.createElement('canvas')
    this.canvas.width = SIZE
    this.canvas.height = SIZE
    this.container.appendChild(this.canvas)

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(SIZE, SIZE)
    this.renderer.setClearColor(0x000000, 0)

    this.scene = new THREE.Scene()
    this.miniCamera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    this.miniCamera.position.set(0, 0, 3.2)
    this.miniCamera.lookAt(0, 0, 0)

    this.ballGroup = new THREE.Group()
    this.scene.add(this.ballGroup)

    this.buildBall()
    this.bindEvents()
  }

  private buildBall(): void {
    // Outer sphere (glass-like)
    const geo = new THREE.SphereGeometry(0.88, 32, 32)
    const mat = new THREE.MeshPhongMaterial({
      color: 0xd0e8ff, transparent: true, opacity: 0.18, side: THREE.FrontSide
    })
    this.ballGroup.add(new THREE.Mesh(geo, mat))

    // Equator rings (X=red, Y=green/up, Z=blue)
    const rings: Array<{ color: number; rot: [number, number, number] }> = [
      { color: 0xff5555, rot: [0, Math.PI / 2, 0] },
      { color: 0x33cc55, rot: [Math.PI / 2, 0, 0] },
      { color: 0x4488ff, rot: [0, 0, 0] },
    ]
    for (const r of rings) {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(0.9, 0.022, 8, 72),
        new THREE.MeshBasicMaterial({ color: r.color, transparent: true, opacity: 0.55 })
      )
      m.rotation.set(...r.rot)
      this.ballGroup.add(m)
    }

    // Direction label sprites
    const dirs: Array<{ label: string; pos: [number, number, number]; preset: PresetView; color: string }> = [
      { label: '前', pos: [0, 0, 1.15],  preset: 'front', color: '#1a6fcc' },
      { label: '後', pos: [0, 0, -1.15], preset: 'back',  color: '#1a6fcc' },
      { label: '右', pos: [1.15, 0, 0],  preset: 'right', color: '#bb2222' },
      { label: '左', pos: [-1.15, 0, 0], preset: 'left',  color: '#bb2222' },
      { label: '上', pos: [0, 1.15, 0],  preset: 'top',   color: '#188833' },
    ]
    for (const d of dirs) {
      const sprite = makeLabel(d.label, d.color)
      sprite.position.set(...d.pos)
      sprite.scale.setScalar(0.48)
      sprite.userData['preset'] = d.preset
      this.ballGroup.add(sprite)
    }

    // Axis tip dots
    const axisTips: Array<{ pos: [number, number, number]; color: number }> = [
      { pos: [0.92, 0, 0],  color: 0xff5555 },
      { pos: [-0.92, 0, 0], color: 0xff8888 },
      { pos: [0, 0.92, 0],  color: 0x33cc55 },
      { pos: [0, 0, 0.92],  color: 0x4488ff },
    ]
    for (const t of axisTips) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        new THREE.MeshBasicMaterial({ color: t.color })
      )
      dot.position.set(...t.pos)
      this.ballGroup.add(dot)
    }

    // Lighting for the glass sphere
    this.scene.add(new THREE.AmbientLight(0xffffff, 2.0))
    const dl = new THREE.DirectionalLight(0xffffff, 1.0)
    dl.position.set(2, 4, 3)
    this.scene.add(dl)
  }

  update(): void {
    // Rotate ball to reflect main camera orientation
    this.ballGroup.quaternion.copy(this.camera.perspCamera.quaternion).invert()
    this.renderer.render(this.scene, this.miniCamera)
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true
      this.dragMoved = false
      this.lastMouse = { x: e.clientX, y: e.clientY }
      this.canvas.setPointerCapture(e.pointerId)
      e.stopPropagation()
    })

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return
      const dx = e.clientX - this.lastMouse.x
      const dy = e.clientY - this.lastMouse.y
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this.dragMoved = true
      this.lastMouse = { x: e.clientX, y: e.clientY }
      // Scale up since the mini canvas is small
      this.camera.applyOrbitDelta(dx * 2.5, dy * 2.5)
      e.stopPropagation()
    })

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.dragMoved) this.handleClick(e)
      this.isDragging = false
      e.stopPropagation()
    })
  }

  private handleClick(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    )
    const ray = new THREE.Raycaster()
    ray.setFromCamera(ndc, this.miniCamera)
    const sprites = this.ballGroup.children.filter(c => c instanceof THREE.Sprite)
    const hits = ray.intersectObjects(sprites)
    if (hits.length) {
      const preset = hits[0]!.object.userData['preset'] as PresetView
      if (preset) this.camera.setPresetView(preset)
    }
  }
}

function makeLabel(text: string, bgColor: string): THREE.Sprite {
  const c = document.createElement('canvas')
  c.width = 64; c.height = 64
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, 64, 64)

  // Circle background
  ctx.fillStyle = bgColor
  ctx.globalAlpha = 0.9
  ctx.beginPath(); ctx.arc(32, 32, 28, 0, Math.PI * 2); ctx.fill()

  // White rim
  ctx.globalAlpha = 1
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(32, 32, 28, 0, Math.PI * 2); ctx.stroke()

  // Text
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(text, 32, 33)

  const tex = new THREE.CanvasTexture(c)
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, sizeAttenuation: true }))
}
