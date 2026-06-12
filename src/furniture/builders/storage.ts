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

export function buildWardrobe(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Body
  g.add(box(W, H, D, 0, H / 2, 0))
  // Door panels (slightly raised)
  const dw = W / 2 - 0.02
  g.add(box(dw - 0.04, H - 0.06, 0.02, -W / 4, H / 2, D / 2 + 0.01))
  g.add(box(dw - 0.04, H - 0.06, 0.02, W / 4, H / 2, D / 2 + 0.01))
  // Handles
  const knob = new THREE.SphereGeometry(0.025, 8, 8)
  const kmat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.2 })
  const kl = new THREE.Mesh(knob, kmat); kl.position.set(-0.04, H / 2, D / 2 + 0.025); g.add(kl)
  const kr = new THREE.Mesh(knob, kmat); kr.position.set(0.04, H / 2, D / 2 + 0.025); g.add(kr)
  return g
}

export function buildBookshelf(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  const thick = 0.03
  // Back panel
  g.add(box(W, H, thick, 0, H / 2, -D / 2 + thick / 2))
  // Side panels
  g.add(box(thick, H, D, -W / 2 + thick / 2, H / 2, 0))
  g.add(box(thick, H, D, W / 2 - thick / 2, H / 2, 0))
  // Top & bottom
  g.add(box(W, thick, D, 0, H - thick / 2, 0))
  g.add(box(W, thick, D, 0, thick / 2, 0))
  // 4 intermediate shelves
  const gap = (H - thick * 2) / 5
  for (let i = 1; i <= 4; i++) {
    g.add(box(W - thick * 2, thick, D, 0, thick + gap * i, 0))
  }
  return g
}

export function buildTVCabinet(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Main body
  g.add(box(W, H, D, 0, H / 2, 0))
  // 3 compartment dividers
  const compW = W / 3
  g.add(box(0.02, H * 0.8, D - 0.04, -compW, H * 0.4, 0))
  g.add(box(0.02, H * 0.8, D - 0.04, compW, H * 0.4, 0))
  // Door panels
  g.add(box(compW - 0.04, H * 0.75, 0.02, -compW * 1.5, H * 0.4, D / 2 + 0.01))
  g.add(box(compW - 0.04, H * 0.75, 0.02, compW * 1.5, H * 0.4, D / 2 + 0.01))
  // Short legs
  ;[[-W / 2 + 0.06, -D / 2 + 0.05], [W / 2 - 0.06, -D / 2 + 0.05],
    [-W / 2 + 0.06, D / 2 - 0.05], [W / 2 - 0.06, D / 2 - 0.05]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.06, 8),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7, roughness: 0.3 })
    )
    leg.position.set(lx!, 0.03, lz!)
    g.add(leg)
  })
  return g
}
