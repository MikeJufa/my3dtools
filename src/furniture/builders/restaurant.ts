import * as THREE from 'three'
import type { FurnitureDimensions } from '../../types/furniture'

function box(w: number, h: number, d: number, x: number, y: number, z: number, color = 0xc8906a): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

// 餐廳吧台 — wide counter + overhang top + base cabinet row
export function buildBarCounter(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Base cabinet
  g.add(box(W, H * 0.85, D * 0.7, 0, H * 0.425, -D * 0.1))
  // Overhang top
  g.add(box(W, 0.04, D, 0, H * 0.85 + 0.02, 0, 0xddccaa))
  // Lower shelf
  g.add(box(W, 0.03, D * 0.6, 0, H * 0.4, -D * 0.1))
  // Back panel
  g.add(box(W, H, 0.04, 0, H / 2, -D / 2 + 0.02, 0xb08060))
  return g
}

// 圓形餐桌 — cylinder top + pedestal + disc base
export function buildRestaurantRoundTable(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, height: H } = dims
  const r = W / 2
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, 0.05, 32),
    new THREE.MeshStandardMaterial({ color: 0xc8906a, roughness: 0.6 })
  )
  top.position.set(0, H - 0.025, 0)
  top.castShadow = true
  g.add(top)
  // Pedestal
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, H - 0.1, 12),
    new THREE.MeshStandardMaterial({ color: 0xa07050, metalness: 0.1 })
  )
  ped.position.set(0, (H - 0.1) / 2, 0)
  ped.castShadow = true
  g.add(ped)
  // Base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0xa07050, metalness: 0.1 })
  )
  base.position.set(0, 0.025, 0)
  g.add(base)
  return g
}

// 卡座沙發 — L-shape booth bench
export function buildBooth(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Back section seat
  g.add(box(W, H * 0.38, D * 0.45, 0, H * 0.19, -D / 2 + D * 0.225))
  // Back section backrest
  g.add(box(W, H * 0.65, D * 0.16, 0, H * 0.38 + H * 0.325, -D / 2 + D * 0.08))
  // Side wing seat
  g.add(box(D * 0.45, H * 0.38, D * 0.45, W / 2 - D * 0.225, H * 0.19, 0))
  // Side wing backrest
  g.add(box(D * 0.16, H * 0.65, D * 0.45, W / 2 - D * 0.08, H * 0.38 + H * 0.325, 0))
  return g
}

// 卡座桌 — narrow booth table
export function buildBoothTable(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  g.add(box(W, 0.04, D, 0, H - 0.02, 0, 0xddccaa))
  // 2 slab legs
  g.add(box(0.06, H - 0.04, D * 0.7, -W * 0.4, (H - 0.04) / 2, 0))
  g.add(box(0.06, H - 0.04, D * 0.7, W * 0.4, (H - 0.04) / 2, 0))
  return g
}

// 收銀台 — cashier counter
export function buildCashierDesk(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Counter
  g.add(box(W, H, D, 0, H / 2, 0))
  // Counter top overhang
  g.add(box(W + 0.05, 0.04, D + 0.06, 0, H + 0.02, 0, 0xddccaa))
  // Monitor stand
  g.add(box(0.25, 0.04, 0.2, W * 0.25, H + 0.04 + 0.02, 0))
  // Monitor screen
  g.add(box(0.3, 0.22, 0.02, W * 0.25, H + 0.04 + 0.02 + 0.13, 0, 0x222222))
  // Cash drawer
  g.add(box(0.3, 0.06, D * 0.6, -W * 0.2, H * 0.5, 0, 0x888880))
  return g
}

// 展示酒櫃 — display cabinet with glass door grid
export function buildDisplayFridge(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Frame
  g.add(box(W, H, D, 0, H / 2, 0, 0x555555))
  // Glass door area (lighter)
  g.add(box(W - 0.06, H - 0.08, 0.02, 0, H / 2, D / 2 + 0.01, 0x88ccee))
  // Horizontal shelf lines
  const shelves = 4
  for (let i = 1; i <= shelves; i++) {
    g.add(box(W - 0.06, 0.02, D - 0.06, 0, (H / (shelves + 1)) * i, 0, 0x777777))
  }
  // Vertical door divider
  g.add(box(0.02, H - 0.08, 0.03, 0, H / 2, D / 2 + 0.015, 0x555555))
  // Handle
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, H * 0.6, 6),
    new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8 })
  )
  handle.position.set(W * 0.4, H / 2, D / 2 + 0.04)
  g.add(handle)
  return g
}

// 服務台 — host/lectern stand
export function buildHostStand(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Base box
  g.add(box(W, H * 0.7, D, 0, H * 0.35, 0))
  // Angled top surface
  const topGeo = new THREE.BoxGeometry(W, 0.04, D * 0.9)
  const topMesh = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0xddccaa }))
  topMesh.rotation.x = -0.2
  topMesh.position.set(0, H * 0.7 + 0.04, D * 0.05)
  topMesh.castShadow = true
  g.add(topMesh)
  return g
}

// 出餐台 — pass-through service counter
export function buildPassCounter(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Main counter
  g.add(box(W, H, D, 0, H / 2, 0))
  // Counter top
  g.add(box(W, 0.04, D + 0.1, 0, H + 0.02, 0, 0xddccaa))
  // Under-shelf
  g.add(box(W - 0.06, 0.03, D - 0.06, 0, H * 0.35, 0))
  // Heat lamp rail (optional visual)
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, W - 0.1, 8),
    new THREE.MeshStandardMaterial({ color: 0xbbbbbb, metalness: 0.7 })
  )
  rail.rotation.z = Math.PI / 2
  rail.position.set(0, H + 0.15, 0)
  g.add(rail)
  return g
}

// 屏風隔板 — freestanding partition screen
export function buildPartitionScreen(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, height: H } = dims
  // Main panel
  g.add(box(W, H, 0.04, 0, H / 2, 0, 0xc8b090))
  // Frame border
  g.add(box(W + 0.04, 0.04, 0.06, 0, H - 0.02, 0, 0x888880))  // top rail
  g.add(box(W + 0.04, 0.04, 0.06, 0, 0.02, 0, 0x888880))       // bottom rail
  g.add(box(0.04, H, 0.06, -W / 2 - 0.02, H / 2, 0, 0x888880)) // left stile
  g.add(box(0.04, H, 0.06, W / 2 + 0.02, H / 2, 0, 0x888880))  // right stile
  // Base feet
  g.add(box(0.2, 0.04, 0.25, -W / 2, 0.02, 0, 0x666655))
  g.add(box(0.2, 0.04, 0.25, W / 2, 0.02, 0, 0x666655))
  return g
}
