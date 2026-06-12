import * as THREE from 'three'
import type { FurnitureDimensions } from '../../types/furniture'

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: 0xc8b090 })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

export function buildSingleBed(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  const frameH = H * 0.15
  // Frame
  g.add(box(W, frameH, D, 0, frameH / 2, 0))
  // Mattress
  const mattH = H * 0.25
  g.add(box(W - 0.06, mattH, D - 0.06, 0, frameH + mattH / 2, 0))
  // Headboard
  g.add(box(W, H * 0.6, 0.1, 0, H * 0.3, -D / 2 + 0.05))
  // Pillow
  g.add(box(W * 0.55, 0.08, 0.25, 0, frameH + mattH + 0.04, -D / 2 + 0.2))
  // Legs
  const lh = frameH
  ;[[-W / 2 + 0.06, -D / 2 + 0.06], [W / 2 - 0.06, -D / 2 + 0.06],
    [-W / 2 + 0.06, D / 2 - 0.06], [W / 2 - 0.06, D / 2 - 0.06]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, lh, 8),
      new THREE.MeshStandardMaterial({ color: 0x8a6840 })
    )
    leg.position.set(lx!, lh / 2, lz!)
    g.add(leg)
  })
  return g
}

export function buildDoubleBed(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  const frameH = H * 0.15
  // Frame
  g.add(box(W, frameH, D, 0, frameH / 2, 0))
  // Mattress
  const mattH = H * 0.28
  g.add(box(W - 0.06, mattH, D - 0.06, 0, frameH + mattH / 2, 0))
  // Headboard with detail
  g.add(box(W, H * 0.7, 0.12, 0, H * 0.35, -D / 2 + 0.06))
  g.add(box(W * 0.9, H * 0.55, 0.05, 0, H * 0.35, -D / 2 + 0.14))
  // 2 pillows
  g.add(box(W * 0.38, 0.09, 0.28, -W * 0.2, frameH + mattH + 0.045, -D / 2 + 0.2))
  g.add(box(W * 0.38, 0.09, 0.28, W * 0.2, frameH + mattH + 0.045, -D / 2 + 0.2))
  // Duvet
  const duvetMat = new THREE.MeshStandardMaterial({ color: 0xf0ede5, roughness: 1 })
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, 0.12, D * 0.6), duvetMat)
  duvet.position.set(0, frameH + mattH + 0.06, D * 0.1)
  duvet.castShadow = true
  g.add(duvet)
  // Legs
  const lh = frameH
  ;[[-W / 2 + 0.06, -D / 2 + 0.06], [W / 2 - 0.06, -D / 2 + 0.06],
    [-W / 2 + 0.06, D / 2 - 0.06], [W / 2 - 0.06, D / 2 - 0.06]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, lh, 8),
      new THREE.MeshStandardMaterial({ color: 0x8a6840 })
    )
    leg.position.set(lx!, lh / 2, lz!)
    g.add(leg)
  })
  return g
}
