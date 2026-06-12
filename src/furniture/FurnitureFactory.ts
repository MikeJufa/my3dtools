import * as THREE from 'three'
import type { FurnitureCatalogEntry, FurnitureDimensions, PlacedFurniture } from '../types/furniture'

export function buildFurnitureGroup(entry: FurnitureCatalogEntry, dims: FurnitureDimensions): THREE.Group {
  const group = entry.buildFn(dims)
  const instanceId = crypto.randomUUID()
  group.userData['catalogId'] = entry.id
  group.userData['instanceId'] = instanceId
  group.traverse(child => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData['instanceId'] = instanceId
      child.castShadow = true
      child.receiveShadow = true
    }
  })
  return group
}

export function createPlacedFurniture(
  entry: FurnitureCatalogEntry,
  position: { x: number; y: number; z: number },
  dims?: FurnitureDimensions
): PlacedFurniture {
  const d = dims ?? { ...entry.defaultDimensions }
  const mesh = buildFurnitureGroup(entry, d)
  mesh.position.set(position.x, position.y, position.z)

  return {
    instanceId: mesh.userData['instanceId'] as string,
    catalogId: entry.id,
    position,
    rotationY: 0,
    dimensions: d,
    materialPresetId: entry.defaultMaterialPresetId,
    mesh
  }
}
