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
    new THREE.CylinderGeometry(r, r, h, 10),
    new THREE.MeshStandardMaterial({ color: 0xc8906a })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  return m
}

export function buildDiningTable(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  const topH = 0.05
  g.add(box(W, topH, D, 0, H - topH / 2, 0))
  const lh = H - topH
  ;[[-W / 2 + 0.07, -D / 2 + 0.07], [W / 2 - 0.07, -D / 2 + 0.07],
    [-W / 2 + 0.07, D / 2 - 0.07], [W / 2 - 0.07, D / 2 - 0.07]].forEach(([lx, lz]) => {
    g.add(box(0.06, lh, 0.06, lx!, lh / 2, lz!))
  })
  return g
}

export function buildRoundTable(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, height: H } = dims
  const r = W / 2
  // Tabletop disc
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, 0.05, 32),
    new THREE.MeshStandardMaterial({ color: 0xc8906a })
  )
  top.position.set(0, H - 0.025, 0)
  top.castShadow = true
  top.receiveShadow = true
  g.add(top)
  // Pedestal column
  g.add(cyl(0.06, H - 0.07, 0, (H - 0.07) / 2, 0))
  // Base disc
  g.add(cyl(r * 0.45, 0.05, 0, 0.025, 0))
  return g
}

export function buildCoffeeTable(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  g.add(box(W, 0.04, D, 0, H - 0.02, 0))
  // Slab base
  g.add(box(W * 0.7, 0.04, D * 0.12, 0, H * 0.2, -D * 0.2))
  g.add(box(W * 0.7, 0.04, D * 0.12, 0, H * 0.2, D * 0.2))
  g.add(box(W * 0.06, H * 0.4, D * 0.12, -W * 0.32, H * 0.2, -D * 0.2))
  g.add(box(W * 0.06, H * 0.4, D * 0.12, W * 0.32, H * 0.2, -D * 0.2))
  g.add(box(W * 0.06, H * 0.4, D * 0.12, -W * 0.32, H * 0.2, D * 0.2))
  g.add(box(W * 0.06, H * 0.4, D * 0.12, W * 0.32, H * 0.2, D * 0.2))
  // Stretcher
  g.add(box(W * 0.7, 0.03, D * 0.5, 0, H * 0.4, 0))
  return g
}

export function buildDesk(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Top
  g.add(box(W, 0.04, D, 0, H - 0.02, 0))
  // Right pedestal
  g.add(box(W * 0.25, H * 0.85, D, W / 2 - W * 0.125, H * 0.425, 0))
  // Drawer dividers
  for (let i = 1; i < 4; i++) {
    g.add(box(W * 0.24, 0.02, D - 0.04, W / 2 - W * 0.125, (H * 0.85 / 4) * i, 0))
  }
  // Left leg
  g.add(box(0.05, H * 0.85, 0.05, -W / 2 + 0.025, H * 0.425, -D / 2 + 0.025))
  g.add(box(0.05, H * 0.85, 0.05, -W / 2 + 0.025, H * 0.425, D / 2 - 0.025))
  return g
}

export function buildSideTable(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  g.add(box(W, 0.04, D, 0, H - 0.02, 0))
  // 3 angled legs
  const lh = H - 0.04
  ;[[0, -D / 2 + 0.04], [-W / 2 + 0.04, D / 2 - 0.04], [W / 2 - 0.04, D / 2 - 0.04]].forEach(([lx, lz]) => {
    const m = box(0.04, lh, 0.04, lx!, lh / 2, lz!)
    m.rotation.y = Math.atan2(lx!, lz!)
    m.rotation.z = 0.08
    g.add(m)
  })
  return g
}
