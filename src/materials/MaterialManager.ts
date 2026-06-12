import * as THREE from 'three'
import type { MaterialPreset } from '../types/materials'
import { TextureCache } from './TextureCache'

const textureCache = new TextureCache()

export function createMaterialFromPreset(preset: MaterialPreset): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: preset.color,
    roughness: preset.roughness,
    metalness: preset.metalness
  })

  if (preset.textureType) {
    const tex = textureCache.get(preset.textureType, preset.color)
    const scale = preset.textureScale ?? 1
    tex.repeat.set(scale, scale)
    mat.map = tex
    mat.color.set(0xffffff) // let texture carry the color
  }

  return mat
}

export class MaterialManager {
  applyPreset(target: THREE.Object3D, preset: MaterialPreset): void {
    const mat = createMaterialFromPreset(preset)
    target.traverse(child => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      // Don't replace handle or ghost materials
      if (mesh.userData['noMaterial']) return
      mesh.material = mat.clone()
    })
  }
}
