import type { WallSegment, RoomData } from '../types/geometry'
import type { PlacedFurniture, FurnitureDimensions } from '../types/furniture'

export interface FurnitureSnapshot {
  instanceId: string
  catalogId: string
  position: { x: number; y: number; z: number }
  rotationY: number
  dimensions: FurnitureDimensions
  materialPresetId: string
}

export interface ProjectData {
  id: string
  name: string
  savedAt: number
  version: 1
  walls: WallSegment[]
  floorMaterialPresetId: string
  furniture: FurnitureSnapshot[]
}

const KEY_PREFIX = 'my3dtools_proj_'
const INDEX_KEY  = 'my3dtools_index'

export class ProjectManager {
  list(): ProjectData[] {
    try {
      const index: string[] = JSON.parse(localStorage.getItem(INDEX_KEY) ?? '[]')
      return index
        .map(id => this.load(id))
        .filter((p): p is ProjectData => p !== null)
        .sort((a, b) => b.savedAt - a.savedAt)
    } catch { return [] }
  }

  save(name: string, roomData: RoomData, furniture: PlacedFurniture[], existingId?: string): ProjectData {
    const id = existingId ?? crypto.randomUUID()
    const data: ProjectData = {
      id, name, version: 1,
      savedAt: Date.now(),
      walls: roomData.walls.map(w => ({ ...w, start: { ...w.start }, end: { ...w.end } })),
      floorMaterialPresetId: roomData.floorMaterialPresetId,
      furniture: furniture.map(f => ({
        instanceId: f.instanceId,
        catalogId: f.catalogId,
        position: { ...f.position },
        rotationY: f.rotationY,
        dimensions: { ...f.dimensions },
        materialPresetId: f.materialPresetId
      }))
    }
    localStorage.setItem(KEY_PREFIX + id, JSON.stringify(data))
    this.addToIndex(id)
    return data
  }

  load(id: string): ProjectData | null {
    try {
      const raw = localStorage.getItem(KEY_PREFIX + id)
      return raw ? (JSON.parse(raw) as ProjectData) : null
    } catch { return null }
  }

  delete(id: string): void {
    localStorage.removeItem(KEY_PREFIX + id)
    const index: string[] = JSON.parse(localStorage.getItem(INDEX_KEY) ?? '[]')
    localStorage.setItem(INDEX_KEY, JSON.stringify(index.filter(i => i !== id)))
  }

  private addToIndex(id: string): void {
    const index: string[] = JSON.parse(localStorage.getItem(INDEX_KEY) ?? '[]')
    if (!index.includes(id)) index.unshift(id)
    localStorage.setItem(INDEX_KEY, JSON.stringify(index))
  }
}
