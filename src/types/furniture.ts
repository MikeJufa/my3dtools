import * as THREE from 'three'

export type FurnitureCategory =
  | 'seating'
  | 'tables'
  | 'storage'
  | 'beds'
  | 'bathroom'
  | 'lighting'
  | 'restaurant'

export interface FurnitureDimensions {
  width: number   // X axis, meters
  depth: number   // Z axis, meters
  height: number  // Y axis, meters
}

export interface FurnitureCatalogEntry {
  id: string
  nameZh: string
  nameEn: string
  category: FurnitureCategory
  defaultDimensions: FurnitureDimensions
  defaultMaterialPresetId: string
  buildFn: (dims: FurnitureDimensions) => THREE.Group
}

export interface PlacedFurniture {
  instanceId: string
  catalogId: string
  position: { x: number; y: number; z: number }
  rotationY: number       // radians
  dimensions: FurnitureDimensions
  materialPresetId: string
  mesh: THREE.Group
}
