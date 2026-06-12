import * as THREE from 'three'
import type { FurnitureDimensions } from '../../types/furniture'

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: 0xc8906a })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

function cyl(r: number, h: number, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h, 12),
    new THREE.MeshStandardMaterial({ color: 0xc8906a })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  return m
}

export function buildSofa(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Seat platform
  g.add(box(W, H * 0.35, D * 0.55, 0, H * 0.175, D * 0.1))
  // Backrest
  g.add(box(W, H * 0.65, D * 0.18, 0, H * 0.35 + H * 0.325, -D * 0.5 + D * 0.09))
  // Armrests
  g.add(box(0.1, H * 0.55, D * 0.6, -W / 2 + 0.05, H * 0.275, D * 0.05))
  g.add(box(0.1, H * 0.55, D * 0.6, W / 2 - 0.05, H * 0.275, D * 0.05))
  // Seat cushions
  const cw = (W - 0.22) / 3
  for (let i = 0; i < 3; i++) {
    const cx = -W / 2 + 0.11 + cw / 2 + i * cw
    g.add(box(cw - 0.02, H * 0.1, D * 0.45, cx, H * 0.35 + H * 0.05, D * 0.1))
  }
  // Legs
  const lh = 0.08
  ;[[-W / 2 + 0.08, -D / 2 + D * 0.05], [W / 2 - 0.08, -D / 2 + D * 0.05],
    [-W / 2 + 0.08, D * 0.4], [W / 2 - 0.08, D * 0.4]].forEach(([lx, lz]) => {
    g.add(cyl(0.04, lh, lx!, lh / 2, lz!))
  })
  return g
}

export function buildArmchair(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  g.add(box(W, H * 0.35, D * 0.6, 0, H * 0.175, D * 0.05))
  g.add(box(W, H * 0.6, D * 0.18, 0, H * 0.35 + H * 0.3, -D * 0.5 + 0.09))
  g.add(box(0.1, H * 0.5, D * 0.65, -W / 2 + 0.05, H * 0.25, D * 0.05))
  g.add(box(0.1, H * 0.5, D * 0.65, W / 2 - 0.05, H * 0.25, D * 0.05))
  ;[[-W / 2 + 0.08, -D / 2 + 0.05], [W / 2 - 0.08, -D / 2 + 0.05],
    [-W / 2 + 0.08, D / 2 - 0.05], [W / 2 - 0.08, D / 2 - 0.05]].forEach(([lx, lz]) => {
    g.add(cyl(0.03, 0.1, lx!, 0.05, lz!))
  })
  return g
}

export function buildDiningChair(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  const seatH = H * 0.45
  // Seat
  g.add(box(W, H * 0.06, D, 0, seatH, 0))
  // Back
  g.add(box(W, H * 0.55, 0.04, 0, seatH + H * 0.06 / 2 + H * 0.55 / 2, -D / 2 + 0.02))
  // 4 legs
  const lh = seatH - H * 0.03
  ;[[-W / 2 + 0.05, -D / 2 + 0.05], [W / 2 - 0.05, -D / 2 + 0.05],
    [-W / 2 + 0.05, D / 2 - 0.05], [W / 2 - 0.05, D / 2 - 0.05]].forEach(([lx, lz]) => {
    g.add(cyl(0.025, lh, lx!, lh / 2, lz!))
  })
  return g
}

export function buildBarStool(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { height: H } = dims
  // Disc seat
  g.add(cyl(0.18, 0.05, 0, H - 0.025, 0))
  // Pole
  g.add(cyl(0.025, H - 0.1, 0, (H - 0.1) / 2, 0))
  // Ring footrest
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.015, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.2 })
  )
  ring.rotation.x = Math.PI / 2
  ring.position.set(0, H * 0.4, 0)
  ring.castShadow = true
  g.add(ring)
  // Disc base
  g.add(cyl(0.2, 0.04, 0, 0.02, 0))
  return g
}
