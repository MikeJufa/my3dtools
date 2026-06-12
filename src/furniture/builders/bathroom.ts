import * as THREE from 'three'
import type { FurnitureDimensions } from '../../types/furniture'

function box(w: number, h: number, d: number, x: number, y: number, z: number, color = 0xeeeeee): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.05 })
  )
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

export function buildToilet(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Base / bowl
  const bowlGeo = new THREE.CylinderGeometry(W * 0.38, W * 0.45, H * 0.45, 16)
  const bowl = new THREE.Mesh(bowlGeo, new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.25 }))
  bowl.position.set(0, H * 0.225, D * 0.1)
  bowl.castShadow = true
  g.add(bowl)
  // Seat lid
  g.add(box(W * 0.78, 0.04, D * 0.52, 0, H * 0.45 + 0.02, D * 0.05))
  // Cistern
  g.add(box(W * 0.7, H * 0.45, D * 0.2, 0, H * 0.45 + H * 0.225, -D * 0.35))
  return g
}

export function buildBathtub(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Outer shell
  g.add(box(W, H, D, 0, H / 2, 0))
  // Inner cavity (darker)
  g.add(box(W - 0.12, H * 0.75, D - 0.1, 0, H * 0.5 + H * 0.06, 0, 0x88aacc))
  // Rim
  g.add(box(W, 0.04, D, 0, H - 0.02, 0, 0xfafafa))
  // Faucet
  const faucetMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.1 })
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.15, 8), faucetMat)
  faucet.position.set(W * 0.3, H + 0.08, 0)
  g.add(faucet)
  return g
}

export function buildSink(dims: FurnitureDimensions): THREE.Group {
  const g = new THREE.Group()
  const { width: W, depth: D, height: H } = dims
  // Basin
  g.add(box(W, H * 0.15, D, 0, H - H * 0.075, 0))
  // Inner basin
  g.add(box(W - 0.06, H * 0.1, D - 0.06, 0, H - H * 0.07, 0, 0xaaddee))
  // Pedestal
  g.add(box(W * 0.3, H * 0.8, D * 0.3, 0, H * 0.4, 0))
  // Faucet
  const faucetMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.1 })
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), faucetMat)
  pole.position.set(0, H + 0.06, -D * 0.2)
  g.add(pole)
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), faucetMat)
  spout.rotation.x = Math.PI / 2
  spout.position.set(0, H + 0.1, -D * 0.15)
  g.add(spout)
  return g
}
