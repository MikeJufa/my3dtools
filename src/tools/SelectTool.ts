import * as THREE from 'three'
import type { SceneManager } from '../core/SceneManager'
import type { CameraController } from '../core/CameraController'
import type { SelectionManager } from '../core/SelectionManager'
import type { PlacedFurniture } from '../types/furniture'
import type { RoomData, WallSegment } from '../types/geometry'

type DragMode = 'none' | 'move' | 'rotate' | 'orbit'

export class SelectTool {
  private isActive = false

  // Move drag state
  private dragMode: DragMode = 'none'
  private dragStartWorld: THREE.Vector3 | null = null
  private dragFurnitureTarget: PlacedFurniture | null = null

  // Rotation drag state
  private rotateStartAngle = 0
  private rotateObjectStartAngle = 0

  // Orbit drag state (left-drag on empty space)
  private orbitLastMouse = { x: 0, y: 0 }

  onStatusUpdate: ((msg: string) => void) | null = null
  // Fired after any rotation so App can rebuild walls and refresh properties
  onWallRotated: ((wall: WallSegment) => void) | null = null
  onFurnitureRotated: ((item: PlacedFurniture) => void) | null = null

  constructor(
    private sceneManager: SceneManager,
    private camera: CameraController,
    private selection: SelectionManager,
    private roomData: RoomData,
    private furniture: PlacedFurniture[]
  ) {}

  activate(): void {
    this.isActive = true
    this.onStatusUpdate?.('點擊選擇；拖拉移動；綠圈拖拉旋轉；R鍵旋轉；Delete刪除')
  }

  deactivate(): void {
    this.isActive = false
    this.dragMode = 'none'
    this.selection.clearSelection()
  }

  onPointerDown(e: PointerEvent): void {
    if (!this.isActive || e.button !== 0) return

    // Priority: check rotation handle first
    if (this.selection.hitTestRotationHandle(e.clientX, e.clientY)) {
      const world = this.camera.screenToWorld(e.clientX, e.clientY)
      if (!world) return
      this.dragMode = 'rotate'
      const c = this.selection.rotationCenter
      this.rotateStartAngle = Math.atan2(world.z - c.z, world.x - c.x)
      this.rotateObjectStartAngle = this.getCurrentObjectAngle()
      return
    }

    // Normal selection / move
    const info = this.selection.pick(e.clientX, e.clientY)
    if (info?.type === 'furniture') {
      const item = this.furniture.find(f => f.instanceId === info.id)
      if (item) {
        this.dragFurnitureTarget = item
        this.dragStartWorld = this.camera.screenToWorld(e.clientX, e.clientY)
        this.dragMode = 'move'
      }
    } else if (!info && this.camera.getMode() === '3d') {
      // Left-drag on empty space = orbit
      this.dragMode = 'orbit'
      this.orbitLastMouse = { x: e.clientX, y: e.clientY }
    }
  }

  onPointerMove(e: PointerEvent): void {
    if (!this.isActive) return

    if (this.dragMode === 'orbit') {
      const dx = e.clientX - this.orbitLastMouse.x
      const dy = e.clientY - this.orbitLastMouse.y
      this.orbitLastMouse = { x: e.clientX, y: e.clientY }
      this.camera.applyOrbitDelta(dx, dy)
      return
    }

    if (this.dragMode === 'move' && this.dragFurnitureTarget && this.dragStartWorld) {
      const world = this.camera.screenToWorld(e.clientX, e.clientY)
      if (!world) return
      const dx = world.x - this.dragStartWorld.x
      const dz = world.z - this.dragStartWorld.z
      this.dragFurnitureTarget.position.x += dx
      this.dragFurnitureTarget.position.z += dz
      this.dragFurnitureTarget.mesh.position.set(
        this.dragFurnitureTarget.position.x,
        this.dragFurnitureTarget.position.y,
        this.dragFurnitureTarget.position.z
      )
      this.dragStartWorld = world
      return
    }

    if (this.dragMode === 'rotate') {
      const world = this.camera.screenToWorld(e.clientX, e.clientY)
      if (!world) return
      const c = this.selection.rotationCenter
      const currentAngle = Math.atan2(world.z - c.z, world.x - c.x)
      const delta = currentAngle - this.rotateStartAngle
      const newAngle = this.rotateObjectStartAngle + delta

      const sel = this.selection.getSelected()
      if (sel?.type === 'furniture') {
        const item = this.furniture.find(f => f.instanceId === sel.id)
        if (item) {
          item.rotationY = newAngle
          item.mesh.rotation.y = newAngle
          this.onFurnitureRotated?.(item)
        }
      } else if (sel?.type === 'wall') {
        const wall = this.roomData.walls.find(w => w.id === sel.id)
        if (wall) {
          rotateWallToAngle(wall, newAngle)
          this.onWallRotated?.(wall)
        }
      }
    }
  }

  onPointerUp(_e: PointerEvent): void {
    if (this.dragMode === 'rotate') {
      this.selection.refreshGizmo()
    }
    this.dragMode = 'none'
    this.dragFurnitureTarget = null
    this.dragStartWorld = null
  }

  onKeyDown(e: KeyboardEvent): void {
    if (!this.isActive) return

    const sel = this.selection.getSelected()

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!sel) return
      if (sel.type === 'furniture') {
        const idx = this.furniture.findIndex(f => f.instanceId === sel.id)
        if (idx >= 0) {
          this.sceneManager.removeFurnitureMesh(sel.id)
          this.furniture.splice(idx, 1)
          this.selection.clearSelection()
        }
      } else if (sel.type === 'wall') {
        const idx = this.roomData.walls.findIndex(w => w.id === sel.id)
        if (idx >= 0) {
          this.sceneManager.removeWallMesh(sel.id)
          this.roomData.walls.splice(idx, 1)
          this.selection.clearSelection()
        }
      }
    }

    if (e.key === 'r' || e.key === 'R') {
      if (sel?.type === 'furniture') {
        const item = this.furniture.find(f => f.instanceId === sel.id)
        if (item) {
          item.rotationY += Math.PI / 2  // 90° snap
          item.mesh.rotation.y = item.rotationY
          this.selection.refreshGizmo()
          this.onFurnitureRotated?.(item)
        }
      } else if (sel?.type === 'wall') {
        const wall = this.roomData.walls.find(w => w.id === sel.id)
        if (wall) {
          rotateWallAroundCenter(wall, Math.PI / 12)  // 15° snap
          this.selection.refreshGizmo()
          this.onWallRotated?.(wall)
        }
      }
    }
  }

  private getCurrentObjectAngle(): number {
    const sel = this.selection.getSelected()
    if (sel?.type === 'furniture') {
      const item = this.furniture.find(f => f.instanceId === sel.id)
      return item?.rotationY ?? 0
    }
    if (sel?.type === 'wall') {
      const wall = this.roomData.walls.find(w => w.id === sel.id)
      if (wall) return Math.atan2(wall.end.z - wall.start.z, wall.end.x - wall.start.x)
    }
    return 0
  }
}

// Rotate a wall segment around its midpoint by a delta angle
export function rotateWallAroundCenter(wall: WallSegment, deltaAngle: number): void {
  const cx = (wall.start.x + wall.end.x) / 2
  const cz = (wall.start.z + wall.end.z) / 2
  const dx = wall.end.x - wall.start.x
  const dz = wall.end.z - wall.start.z
  const halfLen = Math.sqrt(dx * dx + dz * dz) / 2
  const currentAngle = Math.atan2(dz, dx)
  const newAngle = currentAngle + deltaAngle
  wall.start = { x: cx - Math.cos(newAngle) * halfLen, z: cz - Math.sin(newAngle) * halfLen }
  wall.end   = { x: cx + Math.cos(newAngle) * halfLen, z: cz + Math.sin(newAngle) * halfLen }
}

// Rotate a wall to an absolute angle (used during drag)
export function rotateWallToAngle(wall: WallSegment, targetAngle: number): void {
  const cx = (wall.start.x + wall.end.x) / 2
  const cz = (wall.start.z + wall.end.z) / 2
  const dx = wall.end.x - wall.start.x
  const dz = wall.end.z - wall.start.z
  const halfLen = Math.sqrt(dx * dx + dz * dz) / 2
  wall.start = { x: cx - Math.cos(targetAngle) * halfLen, z: cz - Math.sin(targetAngle) * halfLen }
  wall.end   = { x: cx + Math.cos(targetAngle) * halfLen, z: cz + Math.sin(targetAngle) * halfLen }
}

// Get wall angle in degrees 0-360
export function wallAngleDeg(wall: WallSegment): number {
  const a = Math.atan2(wall.end.z - wall.start.z, wall.end.x - wall.start.x)
  return ((a * 180 / Math.PI) % 360 + 360) % 360
}
