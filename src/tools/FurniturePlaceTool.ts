import * as THREE from 'three'
import type { FurnitureCatalogEntry } from '../types/furniture'
import type { SceneManager } from '../core/SceneManager'
import type { CameraController } from '../core/CameraController'
import type { UnitSystem } from '../units/UnitSystem'
import type { PlacedFurniture } from '../types/furniture'
import { buildFurnitureGroup, createPlacedFurniture } from '../furniture/FurnitureFactory'

export class FurniturePlaceTool {
  private isActive = false
  private entry: FurnitureCatalogEntry | null = null
  private ghostGroup: THREE.Group | null = null
  private ghostRotation = 0
  private lastWorldPos: { x: number; z: number } | null = null

  onFurniturePlaced: ((item: PlacedFurniture) => void) | null = null
  onStatusUpdate: ((msg: string) => void) | null = null
  onDeactivate: (() => void) | null = null

  constructor(
    private sceneManager: SceneManager,
    private camera: CameraController,
    private units: UnitSystem
  ) {}

  activate(entry: FurnitureCatalogEntry): void {
    this.deactivate()
    this.isActive = true
    this.entry = entry
    this.ghostRotation = 0
    this.buildGhost()
    this.onStatusUpdate?.(`放置 ${entry.nameZh}：點擊確認位置，R旋轉，Esc取消`)
  }

  deactivate(): void {
    this.isActive = false
    this.entry = null
    this.sceneManager.setGhostMesh(null)
    this.ghostGroup = null
  }

  onPointerDown(e: PointerEvent): void {
    if (!this.isActive || e.button !== 0 || !this.entry || !this.lastWorldPos) return
    const placed = createPlacedFurniture(this.entry, { x: this.lastWorldPos.x, y: 0, z: this.lastWorldPos.z })
    placed.mesh.rotation.y = this.ghostRotation
    placed.rotationY = this.ghostRotation
    this.onFurniturePlaced?.(placed)
    // Keep tool active for multi-place; Escape to stop
  }

  onPointerMove(e: PointerEvent): void {
    if (!this.isActive || !this.ghostGroup) return
    const world = this.camera.screenToWorld(e.clientX, e.clientY)
    if (!world) return
    const g = this.units.config.gridSpacingMinor
    const x = Math.round(world.x / g) * g
    const z = Math.round(world.z / g) * g
    this.lastWorldPos = { x, z }
    this.ghostGroup.position.set(x, 0, z)
  }

  onKeyDown(e: KeyboardEvent): void {
    if (!this.isActive) return
    if (e.key === 'Escape') {
      this.deactivate()
      this.onDeactivate?.()
    }
    if (e.key === 'r' || e.key === 'R') {
      this.ghostRotation += Math.PI / 2
      if (this.ghostGroup) this.ghostGroup.rotation.y = this.ghostRotation
    }
  }

  private buildGhost(): void {
    if (!this.entry) return
    const group = buildFurnitureGroup(this.entry, this.entry.defaultDimensions)
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0x4f8ef7, transparent: true, opacity: 0.5, depthWrite: false
    })
    group.traverse(child => {
      const mesh = child as THREE.Mesh
      if (mesh.isMesh) mesh.material = ghostMat
    })
    this.ghostGroup = group
    this.sceneManager.setGhostMesh(group)
  }
}
