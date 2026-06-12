import * as THREE from 'three'
import type { UnitConfig } from '../types/units'

export class SceneManager {
  readonly scene: THREE.Scene
  readonly renderer: THREE.WebGLRenderer
  private gridGroup: THREE.Group
  private ghostMesh: THREE.Object3D | null = null
  private wallMeshes = new Map<string, THREE.Group>()
  private furnitureMeshes = new Map<string, THREE.Group>()
  private handleGroup: THREE.Group
  floorMesh: THREE.Mesh | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0xe8e8f0)
    this.scene.fog = new THREE.Fog(0xe8e8f0, 45, 90)

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.1

    this.setupLights()
    this.gridGroup = new THREE.Group()
    this.scene.add(this.gridGroup)
    this.handleGroup = new THREE.Group()
    this.scene.add(this.handleGroup)

    this.buildGrid({ mode: 'metric', gridSpacingMinor: 0.1, gridSpacingMajor: 1.0, labelSuffix: 'm', precision: 2 })
  }

  private setupLights(): void {
    const ambient = new THREE.AmbientLight(0xffffff, 0.5)
    this.scene.add(ambient)

    const hemi = new THREE.HemisphereLight(0xddeeff, 0xc8c8d8, 0.6)
    this.scene.add(hemi)

    const sun = new THREE.DirectionalLight(0xfff5e0, 1.2)
    sun.position.set(8, 12, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 0.1
    sun.shadow.camera.far = 60
    sun.shadow.camera.left = -15
    sun.shadow.camera.right = 15
    sun.shadow.camera.top = 15
    sun.shadow.camera.bottom = -15
    sun.shadow.bias = -0.0005
    this.scene.add(sun)

    const fill = new THREE.DirectionalLight(0xd0e8ff, 0.3)
    fill.position.set(-5, 5, -8)
    this.scene.add(fill)
  }

  updateGrid(config: UnitConfig): void {
    while (this.gridGroup.children.length) this.gridGroup.remove(this.gridGroup.children[0]!)
    this.buildGrid(config)
  }

  private buildGrid(config: UnitConfig): void {
    const size = 30
    const minorDiv = Math.round(size / config.gridSpacingMinor)
    const minorGrid = new THREE.GridHelper(size, minorDiv, 0xbbbbcc, 0xccccdd)
    minorGrid.position.y = 0.001
    const minorMat = minorGrid.material as THREE.LineBasicMaterial
    minorMat.transparent = true
    minorMat.opacity = 0.5
    this.gridGroup.add(minorGrid)

    const majorDiv = Math.round(size / config.gridSpacingMajor)
    const majorGrid = new THREE.GridHelper(size, majorDiv, 0x8899cc, 0x9999bb)
    majorGrid.position.y = 0.002
    const majorMat = majorGrid.material as THREE.LineBasicMaterial
    majorMat.transparent = true
    majorMat.opacity = 0.75
    this.gridGroup.add(majorGrid)
  }

  setGhostMesh(obj: THREE.Object3D | null): void {
    if (this.ghostMesh) this.scene.remove(this.ghostMesh)
    this.ghostMesh = obj
    if (obj) this.scene.add(obj)
  }

  addWallMesh(id: string, mesh: THREE.Group): void {
    this.removeWallMesh(id)
    this.wallMeshes.set(id, mesh)
    this.scene.add(mesh)
  }

  removeWallMesh(id: string): void {
    const m = this.wallMeshes.get(id)
    if (m) { this.scene.remove(m); this.wallMeshes.delete(id) }
  }

  addFurnitureMesh(instanceId: string, mesh: THREE.Group): void {
    this.removeFurnitureMesh(instanceId)
    this.furnitureMeshes.set(instanceId, mesh)
    this.scene.add(mesh)
  }

  removeFurnitureMesh(instanceId: string): void {
    const m = this.furnitureMeshes.get(instanceId)
    if (m) { this.scene.remove(m); this.furnitureMeshes.delete(instanceId) }
  }

  setFloorMesh(mesh: THREE.Mesh | null): void {
    if (this.floorMesh) this.scene.remove(this.floorMesh)
    this.floorMesh = mesh
    if (mesh) this.scene.add(mesh)
  }

  get handles(): THREE.Group { return this.handleGroup }

  getWallMesh(id: string): THREE.Group | undefined { return this.wallMeshes.get(id) }

  clearHandles(): void {
    while (this.handleGroup.children.length) this.handleGroup.remove(this.handleGroup.children[0]!)
  }

  addHandle(mesh: THREE.Mesh): void {
    this.handleGroup.add(mesh)
  }

  setHandlesVisible(v: boolean): void {
    this.handleGroup.visible = v
  }

  setGridVisible(v: boolean): void {
    this.gridGroup.visible = v
  }

  setGhostVisible(v: boolean): void {
    if (this.ghostMesh) this.ghostMesh.visible = v
  }

  resize(w: number, h: number): void {
    this.renderer.setSize(w, h)
  }

  render(camera: THREE.Camera): void {
    this.renderer.render(this.scene, camera)
  }

  getAllSelectableObjects(): THREE.Object3D[] {
    const result: THREE.Object3D[] = []
    this.wallMeshes.forEach(g => g.traverse(c => { if ((c as THREE.Mesh).isMesh) result.push(c) }))
    this.furnitureMeshes.forEach(g => g.traverse(c => { if ((c as THREE.Mesh).isMesh) result.push(c) }))
    return result
  }
}
