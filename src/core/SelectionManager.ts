import * as THREE from 'three'
import type { SceneManager } from './SceneManager'
import type { CameraController } from './CameraController'

export type SelectableType = 'wall' | 'furniture' | 'none'

export interface SelectionInfo {
  type: SelectableType
  id: string
  mesh: THREE.Object3D
}

export class SelectionManager {
  private selected: SelectionInfo | null = null
  private boxHelper: THREE.BoxHelper | null = null

  // Rotation gizmo — children are in LOCAL coords; group sits at object center
  private rotationGroup: THREE.Group | null = null
  rotationHandleMesh: THREE.Mesh | null = null
  rotationCenter = new THREE.Vector3()
  rotationRadius = 1

  onSelectionChanged: ((info: SelectionInfo | null) => void) | null = null

  constructor(private scene: SceneManager, private camera: CameraController) {}

  pick(screenX: number, screenY: number): SelectionInfo | null {
    const targets = this.scene.getAllSelectableObjects()
    const hits = this.camera.raycastObjects(screenX, screenY, targets)
    if (!hits.length) {
      this.clearSelection()
      return null
    }

    const hit = hits[0]!.object
    const wallId = this.findUserData(hit, 'wallId')
    const instanceId = this.findUserData(hit, 'instanceId')

    if (wallId) {
      const info: SelectionInfo = { type: 'wall', id: wallId, mesh: hit.parent ?? hit }
      this.setSelected(info)
      return info
    }
    if (instanceId) {
      const info: SelectionInfo = { type: 'furniture', id: instanceId, mesh: this.findRoot(hit, 'instanceId') ?? hit }
      this.setSelected(info)
      return info
    }

    this.clearSelection()
    return null
  }

  hitTestRotationHandle(screenX: number, screenY: number): boolean {
    if (!this.rotationHandleMesh) return false
    const hits = this.camera.raycastObjects(screenX, screenY, [this.rotationHandleMesh])
    return hits.length > 0
  }

  private findUserData(obj: THREE.Object3D, key: string): string | null {
    let cur: THREE.Object3D | null = obj
    while (cur) {
      if (cur.userData[key]) return cur.userData[key] as string
      cur = cur.parent
    }
    return null
  }

  private findRoot(obj: THREE.Object3D, key: string): THREE.Object3D | null {
    let last: THREE.Object3D | null = null
    let cur: THREE.Object3D | null = obj
    while (cur) {
      if (cur.userData[key]) last = cur
      cur = cur.parent
    }
    return last
  }

  private setSelected(info: SelectionInfo): void {
    this.clearSelection()
    this.selected = info

    this.boxHelper = new THREE.BoxHelper(info.mesh, 0x4f8ef7)
    this.scene.scene.add(this.boxHelper)

    this.showRotationGizmo(info.mesh)
    this.onSelectionChanged?.(info)
  }

  clearSelection(): void {
    if (this.boxHelper) {
      this.scene.scene.remove(this.boxHelper)
      this.boxHelper = null
    }
    this.hideRotationGizmo()
    this.selected = null
    this.onSelectionChanged?.(null)
  }

  getSelected(): SelectionInfo | null { return this.selected }

  update(): void {
    this.boxHelper?.update()
    if (this.selected && this.rotationGroup) {
      this.trackGizmoToObject(this.selected.mesh)
    }
  }

  refreshGizmo(): void {
    if (this.selected) {
      this.hideRotationGizmo()
      this.showRotationGizmo(this.selected.mesh)
    }
    this.boxHelper?.update()
  }

  private showRotationGizmo(mesh: THREE.Object3D): void {
    const box = new THREE.Box3().setFromObject(mesh)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const r = Math.max(size.x, size.z) / 2 + 0.35
    this.rotationCenter.copy(center)
    this.rotationRadius = r
    const yPos = box.max.y + 0.08

    const group = new THREE.Group()
    group.position.set(center.x, yPos, center.z)

    // Ring placed at local (0,0,0), lying flat
    const ringGeo = new THREE.RingGeometry(r - 0.055, r + 0.055, 48)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22cc88, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthTest: false
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.userData['noMaterial'] = true
    group.add(ring)

    // Handle sphere at local (+r, 0, 0)
    const handleGeo = new THREE.SphereGeometry(0.1, 10, 10)
    const handleMat = new THREE.MeshBasicMaterial({ color: 0x44ffaa, depthTest: false })
    const handle = new THREE.Mesh(handleGeo, handleMat)
    handle.position.set(r, 0, 0)
    handle.userData['isRotationHandle'] = true
    handle.userData['noMaterial'] = true
    this.rotationHandleMesh = handle
    group.add(handle)

    // Arrow indicator (tangent direction)
    const arrowGeo = new THREE.ConeGeometry(0.08, 0.18, 8)
    const arrowMesh = new THREE.Mesh(arrowGeo, new THREE.MeshBasicMaterial({ color: 0x44ffaa, depthTest: false }))
    arrowMesh.rotation.z = -Math.PI / 2
    arrowMesh.position.set(r, 0, -0.18)
    arrowMesh.userData['noMaterial'] = true
    group.add(arrowMesh)

    this.rotationGroup = group
    this.scene.scene.add(group)
  }

  private hideRotationGizmo(): void {
    if (this.rotationGroup) {
      this.scene.scene.remove(this.rotationGroup)
      this.rotationGroup = null
      this.rotationHandleMesh = null
    }
  }

  // Called every frame to keep gizmo centered on the selected object
  private trackGizmoToObject(mesh: THREE.Object3D): void {
    if (!this.rotationGroup) return
    const box = new THREE.Box3().setFromObject(mesh)
    const center = box.getCenter(new THREE.Vector3())
    const yPos = box.max.y + 0.08
    this.rotationCenter.copy(center)
    this.rotationGroup.position.set(center.x, yPos, center.z)
  }
}
