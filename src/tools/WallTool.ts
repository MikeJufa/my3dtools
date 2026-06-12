import * as THREE from 'three'
import type { Vec2, WallSegment, RoomData, DragHandle } from '../types/geometry'
import type { SceneManager } from '../core/SceneManager'
import type { CameraController } from '../core/CameraController'
import type { UnitSystem } from '../units/UnitSystem'
import { SnapHelper } from '../geometry/SnapHelper'
import { buildWallMesh } from '../geometry/WallBuilder'
import { buildFloorMesh } from '../geometry/FloorBuilder'
import { getPreset, DEFAULT_WALL_PRESET_ID, DEFAULT_FLOOR_PRESET_ID } from '../materials/presets'

type WallToolState = 'idle' | 'drawing' | 'hover_handle' | 'dragging_handle'

const HANDLE_RADIUS = 0.12
const HANDLE_COLOR = 0x4f8ef7
const HANDLE_HOVER_COLOR = 0xffffff

export class WallTool {
  private state: WallToolState = 'idle'
  private anchorPoint: Vec2 | null = null
  private previewLine: THREE.Line | null = null
  private previewLabel: string = ''
  private snapHelper = new SnapHelper()
  private handles: THREE.Mesh[] = []
  private hoveredHandle: THREE.Mesh | null = null
  private activeDragHandle: DragHandle | null = null
  private isActive = false

  onWallCreated: ((wall: WallSegment) => void) | null = null
  onWallEdited: ((wall: WallSegment) => void) | null = null
  onStatusUpdate: ((msg: string, coord?: string) => void) | null = null

  constructor(
    private roomData: RoomData,
    private sceneManager: SceneManager,
    private camera: CameraController,
    private units: UnitSystem
  ) {}

  activate(): void {
    this.isActive = true
    this.rebuildHandles()
    this.onStatusUpdate?.('點擊開始繪製牆體，右鍵/Esc完成', '')
  }

  deactivate(): void {
    this.isActive = false
    this.state = 'idle'
    this.anchorPoint = null
    this.clearPreview()
    this.sceneManager.clearHandles()
    this.handles = []
  }

  onPointerDown(e: PointerEvent): void {
    if (!this.isActive) return
    if (e.button === 2) { this.finishDrawing(); return }

    const world = this.camera.screenToWorld(e.clientX, e.clientY)
    if (!world) return
    const raw: Vec2 = { x: world.x, z: world.z }
    const shift = e.shiftKey

    if (this.state === 'hover_handle' && this.hoveredHandle) {
      const hd = this.hoveredHandle.userData['dragHandle'] as DragHandle
      this.activeDragHandle = hd
      this.state = 'dragging_handle'
      return
    }

    const snapped = this.snapHelper.snap(raw, this.roomData.walls, this.units.config, shift ? this.anchorPoint ?? undefined : undefined)
    const pt = snapped.point

    if (this.state === 'idle') {
      this.anchorPoint = pt
      this.state = 'drawing'
      this.onStatusUpdate?.('繼續點擊設置端點，右鍵/Esc完成', '')
    } else if (this.state === 'drawing' && this.anchorPoint) {
      const dist = Math.sqrt((pt.x - this.anchorPoint.x) ** 2 + (pt.z - this.anchorPoint.z) ** 2)
      if (dist < 0.05) return

      this.commitWall(this.anchorPoint, pt)
      // Auto-close if loop is now complete
      if (this.isClosedLoop()) {
        this.rebuildFloor()
        this.finishDrawing()
        return
      }
      this.anchorPoint = pt
    }
  }

  onPointerMove(e: PointerEvent): void {
    if (!this.isActive) return
    const world = this.camera.screenToWorld(e.clientX, e.clientY)
    if (!world) return
    const raw: Vec2 = { x: world.x, z: world.z }

    if (this.state === 'dragging_handle' && this.activeDragHandle) {
      const snapped = this.snapHelper.snap(raw, this.roomData.walls.filter(w => w.id !== this.activeDragHandle!.wallId), this.units.config)
      const pt = snapped.point
      const wall = this.roomData.walls.find(w => w.id === this.activeDragHandle!.wallId)
      if (wall) {
        if (this.activeDragHandle.type === 'start') wall.start = pt
        else wall.end = pt
        const preset = getPreset(wall.materialPresetId)
        const group = this.sceneManager.getWallMesh(wall.id)
        if (group) {
          while (group.children.length) group.remove(group.children[0]!)
          buildWallMesh(wall, preset).children.forEach(c => group.add(c))
        }
        this.rebuildFloor()
        this.onWallEdited?.(wall)
      }
      this.rebuildHandles()
      return
    }

    if (this.state === 'drawing' && this.anchorPoint) {
      const snapped = this.snapHelper.snap(raw, this.roomData.walls, this.units.config, e.shiftKey ? this.anchorPoint : undefined)
      const pt = snapped.point
      this.updatePreviewLine(this.anchorPoint, pt)
      const len = Math.sqrt((pt.x - this.anchorPoint.x) ** 2 + (pt.z - this.anchorPoint.z) ** 2)
      this.previewLabel = this.units.formatShort(len)
      const coord = `X: ${this.units.formatShort(pt.x)}  Z: ${this.units.formatShort(pt.z)}`
      this.onStatusUpdate?.(`長度: ${this.previewLabel}  [右鍵/Esc完成]`, coord)
      return
    }

    // Check handle hover
    if (this.state === 'idle' || this.state === 'hover_handle') {
      const handleMeshes = this.handles as THREE.Object3D[]
      const hits = this.camera.raycastObjects(e.clientX, e.clientY, handleMeshes)
      if (hits.length) {
        const h = hits[0]!.object as THREE.Mesh
        if (h !== this.hoveredHandle) {
          this.setHandleHover(this.hoveredHandle, false)
          this.setHandleHover(h, true)
          this.hoveredHandle = h
          this.state = 'hover_handle'
        }
      } else {
        if (this.hoveredHandle) {
          this.setHandleHover(this.hoveredHandle, false)
          this.hoveredHandle = null
        }
        if (this.state === 'hover_handle') this.state = 'idle'
      }
    }
  }

  onPointerUp(_e: PointerEvent): void {
    if (this.state === 'dragging_handle') {
      this.activeDragHandle = null
      this.state = 'idle'
      this.rebuildHandles()
    }
  }

  onKeyDown(e: KeyboardEvent): void {
    if (!this.isActive) return
    if (e.key === 'Escape') this.finishDrawing()
  }

  private commitWall(from: Vec2, to: Vec2): void {
    const id = crypto.randomUUID()
    const wall: WallSegment = {
      id,
      start: { ...from },
      end: { ...to },
      thickness: 0.15,
      height: 2.8,
      materialPresetId: DEFAULT_WALL_PRESET_ID
    }
    this.roomData.walls.push(wall)
    const preset = getPreset(DEFAULT_WALL_PRESET_ID)
    const mesh = buildWallMesh(wall, preset)
    this.sceneManager.addWallMesh(id, mesh)
    this.rebuildFloor()
    this.rebuildHandles()
    this.onWallCreated?.(wall)
  }

  private finishDrawing(): void {
    this.state = 'idle'
    this.anchorPoint = null
    this.clearPreview()
    this.onStatusUpdate?.('點擊開始繪製牆體', '')
  }

  private rebuildFloor(): void {
    const preset = getPreset(this.roomData.floorMaterialPresetId)
    const mesh = buildFloorMesh(this.roomData.walls, preset)
    this.sceneManager.setFloorMesh(mesh)
  }

  private rebuildHandles(): void {
    this.sceneManager.clearHandles()
    this.handles = []
    for (const wall of this.roomData.walls) {
      this.addHandle(wall, 'start')
      this.addHandle(wall, 'end')
    }
  }

  private addHandle(wall: WallSegment, type: 'start' | 'end'): void {
    const geo = new THREE.SphereGeometry(HANDLE_RADIUS, 8, 8)
    const mat = new THREE.MeshBasicMaterial({ color: HANDLE_COLOR, depthTest: false })
    const mesh = new THREE.Mesh(geo, mat)
    const pt = type === 'start' ? wall.start : wall.end
    mesh.position.set(pt.x, 0.05, pt.z)
    mesh.userData['dragHandle'] = { wallId: wall.id, type, worldPos: pt } as DragHandle
    mesh.userData['noMaterial'] = true
    this.sceneManager.addHandle(mesh)
    this.handles.push(mesh)
  }

  private setHandleHover(mesh: THREE.Mesh | null, hover: boolean): void {
    if (!mesh) return
    const mat = mesh.material as THREE.MeshBasicMaterial
    mat.color.set(hover ? HANDLE_HOVER_COLOR : HANDLE_COLOR)
    mesh.scale.setScalar(hover ? 1.4 : 1)
  }

  private updatePreviewLine(from: Vec2, to: Vec2): void {
    this.clearPreview()
    const pts = [new THREE.Vector3(from.x, 0.05, from.z), new THREE.Vector3(to.x, 0.05, to.z)]
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const mat = new THREE.LineDashedMaterial({ color: 0x4f8ef7, dashSize: 0.2, gapSize: 0.1 })
    this.previewLine = new THREE.Line(geo, mat)
    this.previewLine.computeLineDistances()
    this.sceneManager.scene.add(this.previewLine)
  }

  private clearPreview(): void {
    if (this.previewLine) {
      this.sceneManager.scene.remove(this.previewLine)
      this.previewLine.geometry.dispose()
      this.previewLine = null
    }
  }

  private isClosedLoop(): boolean {
    const walls = this.roomData.walls
    if (walls.length < 3) return false
    const key = (v: Vec2) => `${v.x.toFixed(3)},${v.z.toFixed(3)}`
    const endMap = new Map<string, number>()
    for (const w of walls) {
      endMap.set(key(w.start), (endMap.get(key(w.start)) ?? 0) + 1)
      endMap.set(key(w.end), (endMap.get(key(w.end)) ?? 0) + 1)
    }
    return [...endMap.values()].every(v => v === 2)
  }
}
