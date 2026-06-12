import * as THREE from 'three'
import type { WallSegment, Vec2 } from '../types/geometry'
import type { MaterialPreset } from '../types/materials'
import { createMaterialFromPreset } from '../materials/MaterialManager'

// Build floor mesh from closed wall loop using ear-clipping triangulation
export function buildFloorMesh(walls: WallSegment[], preset?: MaterialPreset): THREE.Mesh | null {
  const polygon = extractPolygon(walls)
  if (!polygon) return null

  const geo = earclip(polygon)
  if (!geo) return null

  const mat = preset
    ? createMaterialFromPreset(preset)
    : new THREE.MeshStandardMaterial({ color: 0xc8b89a, roughness: 0.8 })

  const mesh = new THREE.Mesh(geo, mat)
  mesh.receiveShadow = true
  mesh.userData['role'] = 'floor'
  return mesh
}

function extractPolygon(walls: WallSegment[]): Vec2[] | null {
  if (walls.length < 3) return null

  // Build adjacency to order walls into a polygon ring
  const endMap = new Map<string, WallSegment[]>()
  const key = (v: Vec2) => `${v.x.toFixed(3)},${v.z.toFixed(3)}`

  for (const w of walls) {
    const sk = key(w.start)
    const ek = key(w.end)
    if (!endMap.has(sk)) endMap.set(sk, [])
    if (!endMap.has(ek)) endMap.set(ek, [])
    endMap.get(sk)!.push(w)
    endMap.get(ek)!.push(w)
  }

  // Check all vertices have degree 2 (closed loop requirement)
  for (const [, segs] of endMap) {
    if (segs.length !== 2) return null
  }

  // Trace ring starting from first wall
  const ordered: Vec2[] = []
  const visitedIds = new Set<string>()
  let current: Vec2 = { ...walls[0]!.start }
  let prevKey = ''

  for (let i = 0; i < walls.length; i++) {
    ordered.push({ ...current })
    const ck = key(current)
    const connected = endMap.get(ck) ?? []
    let next: Vec2 | null = null
    for (const seg of connected) {
      if (visitedIds.has(seg.id)) continue
      visitedIds.add(seg.id)
      const sk = key(seg.start)
      next = sk === ck ? { ...seg.end } : { ...seg.start }
      break
    }
    if (!next) break
    prevKey = ck
    void prevKey
    current = next
  }

  return ordered.length >= 3 ? ordered : null
}

function earclip(polygon: Vec2[]): THREE.BufferGeometry | null {
  const n = polygon.length
  if (n < 3) return null

  // Compute signed area to determine winding; ensure CCW for the algorithm
  let signedArea = 0
  for (let i = 0; i < n; i++) {
    const a = polygon[i]!, b = polygon[(i + 1) % n]!
    signedArea += (b.x - a.x) * (b.z + a.z)
  }
  // If CW (signedArea > 0 in XZ with standard axis), reverse to make CCW
  const poly = signedArea > 0 ? [...polygon].reverse() : [...polygon]

  const vertices: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  // Compute bounding box for UV
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (const p of poly) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x)
    minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z)
  }
  const uRange = Math.max(maxX - minX, 0.01)
  const vRange = Math.max(maxZ - minZ, 0.01)

  for (const p of poly) {
    vertices.push(p.x, 0, p.z)
    uvs.push((p.x - minX) / uRange * (uRange / 4), (p.z - minZ) / vRange * (vRange / 4))
  }

  // Ear-clipping
  const idx = Array.from({ length: n }, (_, i) => i)
  let remaining = n
  let maxIter = n * n * 2
  let iter = 0

  while (remaining > 3 && iter++ < maxIter) {
    let earFound = false
    for (let i = 0; i < remaining; i++) {
      const prev = idx[(i - 1 + remaining) % remaining]!
      const curr = idx[i]!
      const next = idx[(i + 1) % remaining]!

      const a = poly[prev]!, b = poly[curr]!, c = poly[next]!

      if (cross2d(a, b, c) <= 0) continue // not convex

      let isEar = true
      for (let j = 0; j < remaining; j++) {
        const jIdx = idx[j]!
        if (jIdx === prev || jIdx === curr || jIdx === next) continue
        if (inTriangle(a, b, c, poly[jIdx]!)) { isEar = false; break }
      }

      if (isEar) {
        indices.push(prev, curr, next)
        idx.splice(i, 1)
        remaining--
        earFound = true
        break
      }
    }
    if (!earFound) break
  }

  if (remaining === 3) {
    indices.push(idx[0]!, idx[1]!, idx[2]!)
  }

  if (indices.length < 3) return null

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function cross2d(a: Vec2, b: Vec2, c: Vec2): number {
  return (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
}

function inTriangle(a: Vec2, b: Vec2, c: Vec2, p: Vec2): boolean {
  return cross2d(a, b, p) > 0 && cross2d(b, c, p) > 0 && cross2d(c, a, p) > 0
}
