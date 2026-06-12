import * as THREE from 'three'
import type { Vec2, WallSegment, SnapResult } from '../types/geometry'
import type { UnitConfig } from '../types/units'

function dist2(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x, dz = a.z - b.z
  return dx * dx + dz * dz
}

function pointToSegmentDist(p: Vec2, a: Vec2, b: Vec2): { closest: Vec2; t: number } {
  const abx = b.x - a.x, abz = b.z - a.z
  const len2 = abx * abx + abz * abz
  if (len2 < 1e-9) return { closest: a, t: 0 }
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * abx + (p.z - a.z) * abz) / len2))
  return { closest: { x: a.x + t * abx, z: a.z + t * abz }, t }
}

export class SnapHelper {
  // World-space snap distance (meters)
  private readonly ENDPOINT_SNAP = 0.5
  private readonly MIDPOINT_SNAP = 0.35

  snap(raw: Vec2, walls: WallSegment[], config: UnitConfig, shiftAngle?: Vec2): SnapResult {
    // 1. Endpoint snap
    for (const w of walls) {
      if (dist2(raw, w.start) < this.ENDPOINT_SNAP ** 2) return { point: { ...w.start }, snapType: 'endpoint' }
      if (dist2(raw, w.end) < this.ENDPOINT_SNAP ** 2) return { point: { ...w.end }, snapType: 'endpoint' }
    }
    // 2. Midpoint snap
    for (const w of walls) {
      const mid: Vec2 = { x: (w.start.x + w.end.x) / 2, z: (w.start.z + w.end.z) / 2 }
      if (dist2(raw, mid) < this.MIDPOINT_SNAP ** 2) return { point: mid, snapType: 'midpoint' }
    }
    // 3. Angle snap (Shift held)
    if (shiftAngle) {
      const snapped = this.angleSnap(raw, shiftAngle)
      const grid = this.gridSnap(snapped, config)
      return { point: grid, snapType: 'angle' }
    }
    // 4. Grid snap
    return { point: this.gridSnap(raw, config), snapType: 'grid' }
  }

  private gridSnap(p: Vec2, config: UnitConfig): Vec2 {
    const g = config.gridSpacingMinor
    return { x: Math.round(p.x / g) * g, z: Math.round(p.z / g) * g }
  }

  private angleSnap(p: Vec2, anchor: Vec2): Vec2 {
    const dx = p.x - anchor.x, dz = p.z - anchor.z
    const len = Math.sqrt(dx * dx + dz * dz)
    if (len < 1e-6) return p
    const angle = Math.atan2(dz, dx)
    const snap = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4)
    return { x: anchor.x + Math.cos(snap) * len, z: anchor.z + Math.sin(snap) * len }
  }

  // Find if point P lies on segment AB; returns t (0..1) if so
  findOnSegment(p: Vec2, a: Vec2, b: Vec2): number | null {
    const { closest, t } = pointToSegmentDist(p, a, b)
    if (t > 0.01 && t < 0.99 && dist2(p, closest) < 0.08 ** 2) return t
    return null
  }
}

export { dist2, pointToSegmentDist }

// Project a world point to screen coords
export function worldToScreen(pos: THREE.Vector3, camera: THREE.Camera, canvas: HTMLCanvasElement): { x: number; y: number } {
  const v = pos.clone().project(camera)
  return {
    x: (v.x * 0.5 + 0.5) * canvas.clientWidth,
    y: (-v.y * 0.5 + 0.5) * canvas.clientHeight
  }
}
