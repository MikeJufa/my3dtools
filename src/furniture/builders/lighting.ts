import * as THREE from 'three'
import type { FurnitureDimensions } from '../../types/furniture'

export function buildFloorLamp(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { height: H } = dims
  // Disc base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16),
    new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7, roughness: 0.3 })
  )
  base.position.set(0, 0.02, 0)
  base.castShadow = true
  g.add(base)
  // Pole
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.02, H - 0.1, 10),
    new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.8, roughness: 0.2 })
  )
  pole.position.set(0, (H - 0.1) / 2 + 0.04, 0)
  pole.castShadow = true
  g.add(pole)
  // Shade (cone)
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.3, 16),
    new THREE.MeshStandardMaterial({ color: 0xf5e6c0, roughness: 0.9, side: THREE.DoubleSide })
  )
  shade.position.set(0, H - 0.05, 0)
  shade.castShadow = true
  g.add(shade)
  // Bulb
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffcc, emissive: 0xffffcc, emissiveIntensity: 0.5 })
  )
  bulb.position.set(0, H - 0.16, 0)
  g.add(bulb)
  return g
}

export function buildPendantLight(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { height: H } = dims
  // Wire
  const wire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, H * 0.7, 6),
    new THREE.MeshStandardMaterial({ color: 0x333333 })
  )
  wire.position.set(0, H - H * 0.35, 0)
  g.add(wire)
  // Shade (inverted cone)
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.22, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xd4b896, roughness: 0.8, side: THREE.DoubleSide })
  )
  shade.rotation.x = Math.PI
  shade.position.set(0, H * 0.3 - 0.11, 0)
  g.add(shade)
  // Bulb
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffdd, emissive: 0xffffcc, emissiveIntensity: 0.6 })
  )
  bulb.position.set(0, H * 0.3, 0)
  g.add(bulb)
  return g
}
