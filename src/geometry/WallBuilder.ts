import * as THREE from 'three'
import type { WallSegment } from '../types/geometry'
import type { MaterialPreset } from '../types/materials'
import { createMaterialFromPreset } from '../materials/MaterialManager'

export function buildWallMesh(segment: WallSegment, preset?: MaterialPreset): THREE.Group {
  const group = new THREE.Group()
  group.userData['wallId'] = segment.id

  const dx = segment.end.x - segment.start.x
  const dz = segment.end.z - segment.start.z
  const length = Math.sqrt(dx * dx + dz * dz)
  const angle = Math.atan2(dz, dx)

  if (length < 0.01) return group

  const mat = preset ? createMaterialFromPreset(preset) : new THREE.MeshStandardMaterial({ color: 0xddddcc })

  // Main wall body
  const bodyGeo = new THREE.BoxGeometry(length, segment.height, segment.thickness)
  // UV repeat: U per 2.4m, V per 2.8m
  scaleUV(bodyGeo, length / 2.4, segment.height / 2.8)
  const body = new THREE.Mesh(bodyGeo, mat.clone())
  body.castShadow = true
  body.receiveShadow = true
  body.userData['wallId'] = segment.id
  body.userData['role'] = 'body'

  const midX = (segment.start.x + segment.end.x) / 2
  const midZ = (segment.start.z + segment.end.z) / 2
  body.position.set(midX, segment.height / 2, midZ)
  body.rotation.y = -angle
  group.add(body)

  return group
}

export function rebuildWallMesh(group: THREE.Group, segment: WallSegment, preset?: MaterialPreset): void {
  while (group.children.length) group.remove(group.children[0]!)
  const rebuilt = buildWallMesh(segment, preset)
  rebuilt.children.forEach(c => group.add(c))
}

function scaleUV(geo: THREE.BufferGeometry, uScale: number, vScale: number): void {
  const uv = geo.attributes['uv']
  if (!uv) return
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, uv.getX(i) * uScale)
    uv.setY(i, uv.getY(i) * vScale)
  }
  uv.needsUpdate = true
}
