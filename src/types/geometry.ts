export interface Vec2 {
  x: number
  z: number
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface WallSegment {
  id: string
  start: Vec2
  end: Vec2
  thickness: number   // meters, default 0.15
  height: number      // meters, default 2.8
  materialPresetId: string
}

export interface RoomData {
  walls: WallSegment[]
  floorMaterialPresetId: string
}

export type HandleType = 'start' | 'end'

export interface DragHandle {
  wallId: string
  type: HandleType
  worldPos: Vec2
}

export type SnapType = 'grid' | 'endpoint' | 'midpoint' | 'angle' | 'none'

export interface SnapResult {
  point: Vec2
  snapType: SnapType
}
